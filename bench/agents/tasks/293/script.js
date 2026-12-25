const FROM = "2026-02-11";
const TO = "2026-02-13";
const NOW = Date.parse("2026-02-11T07:20:00Z");
const NOTE = "Off sick this week, back on Monday.";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const messageOf = (error) => String((error && error.message) || error);

// "Service busy" means that nothing has changed, so the call can be repeated.
async function whenNotBusy(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 8 || !/service busy/i.test(messageOf(error))) throw error;
      await sleep(Math.min(500 * 2 ** (attempt - 1), 5000));
    }
  }
}

// Read the whole calendar first, then change it.
const events = new Map();
let pageToken;
do {
  const result = await tools.listEvents(
    pageToken ? { from: FROM, to: TO, pageToken } : { from: FROM, to: TO }
  );
  for (const event of result.events) events.set(event.id, event);
  pageToken = result.nextPageToken;
} while (pageToken);

const cancelled = [];
const declined = [];
const failed = [];
const leftAsIs = [];

for (const event of events.values()) {
  if (event.status === "cancelled") continue;
  if (Date.parse(event.end) <= NOW) continue;

  const entry = {
    title: event.title,
    start: event.start.slice(0, 16).replace("T", " "),
    end: event.end.slice(0, 16).replace("T", " "),
    allDay: event.allDay,
  };

  if (event.visibility === "private") {
    leftAsIs.push({
      ...entry,
      reason: "private",
      host: event.isOrganizer ? "you" : event.organizer.name,
      attendeeCount: event.attendeeCount,
    });
    continue;
  }

  if (event.isOrganizer) {
    if (event.attendeeCount === 0) {
      leftAsIs.push({ ...entry, reason: "only you" });
      continue;
    }
    try {
      await whenNotBusy(() => tools.cancelEvent({ eventId: event.id, note: NOTE }));
      cancelled.push({ ...entry, attendeeCount: event.attendeeCount });
    } catch (error) {
      failed.push({ ...entry, action: "cancel", error: messageOf(error) });
    }
    continue;
  }

  if (event.myResponse === "declined") {
    leftAsIs.push({ ...entry, reason: "already declined", host: event.organizer.name });
    continue;
  }
  try {
    await whenNotBusy(() =>
      tools.respondToEvent({ eventId: event.id, response: "declined", note: NOTE })
    );
    declined.push({ ...entry, host: event.organizer.name });
  } catch (error) {
    failed.push({ ...entry, action: "decline", host: event.organizer.name, error: messageOf(error) });
  }
}

return { cancelled, declined, failed, leftAsIs };
