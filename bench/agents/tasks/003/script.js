const CUTOFF = Date.parse("2026-11-01T00:00:00Z");
const NOTE = "Closed 8 Dec 2026, no answer to quote";
const MAX_ATTEMPTS = 8;

async function retryWhenBusy(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS || !/service busy/i.test(error.message)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
    }
  }
}

// Read every page before changing anything, because closing deals changes this list.
const quoted = [];
let cursor = null;
do {
  const page = await tools.listDeals(cursor ? { stage: "quote_sent", cursor } : { stage: "quote_sent" });
  quoted.push(...page.deals);
  cursor = page.nextCursor;
} while (cursor);

const old = quoted.filter((deal) => Date.parse(deal.lastContactAt) < CUTOFF);
const waitsForPermit = (deal) => deal.tags.some((tag) => tag.trim().toLowerCase() === "waiting-permit");
const brief = (deal) => ({
  id: deal.id,
  title: deal.title,
  contact: deal.contact.name,
  value: deal.value,
  lastContactAt: deal.lastContactAt,
});

const closed = [];
const notClosed = [];
const closedWithoutNote = [];

for (const deal of old.filter((d) => !waitsForPermit(d))) {
  try {
    await retryWhenBusy(() => tools.updateDeal({ id: deal.id, stage: "lost", lostReason: "No reply" }));
  } catch (error) {
    notClosed.push({ ...brief(deal), error: error.message });
    continue;
  }
  closed.push(brief(deal));

  try {
    await retryWhenBusy(() => tools.addNote({ dealId: deal.id, text: NOTE }));
  } catch (error) {
    closedWithoutNote.push({ ...brief(deal), error: error.message });
  }
}

const total = closed.reduce((sum, deal) => sum + (deal.value ?? 0), 0);

return {
  closedCount: closed.length,
  totalValuePoundsWithoutVat: Math.round(total * 100) / 100,
  closedWithoutPrice: closed.filter((deal) => deal.value === null).map((deal) => deal.title),
  closed,
  notClosed,
  closedWithoutNote,
  leftAloneWaitingPermit: old.filter(waitsForPermit).map(brief),
};
