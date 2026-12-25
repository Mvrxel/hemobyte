const summaries = new Map();
let page = 1;
while (page) {
  const result = await tools.searchEmails({ after: "2026-12-01", page });
  for (const email of result.emails) summaries.set(email.id, email);
  page = result.nextPage;
}

async function inBatches(items, size, run) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(run))));
  }
  return results;
}

const emails = await inBatches([...summaries.keys()], 10, (id) => tools.getEmail({ id }));
// Oldest first, because the first mail with a number is normally the shop's dispatch note.
emails.sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));

const TRACKING_NUMBER = /(?<![A-Z0-9])([A-Z]{2})[\s-]*((?:\d[\s-]*){9})GB(?![A-Z0-9])/gi;
const isRoyalMail = (from) => /royal[\s-]*mail/i.test(`${from.name} ${from.address}`);

const parcels = new Map();
for (const email of emails) {
  const text = `${email.subject}\n${email.body}`;
  for (const match of text.matchAll(TRACKING_NUMBER)) {
    const trackingNumber = `${match[1]}${match[2].replace(/\D/g, "")}GB`.toUpperCase();
    if (!parcels.has(trackingNumber)) parcels.set(trackingNumber, []);
    parcels.get(trackingNumber).push({
      from: email.from,
      subject: email.subject,
      receivedAt: email.receivedAt,
      spam: email.folder === "spam",
      royalMail: isRoyalMail(email.from),
      excerpt: text.slice(Math.max(0, match.index - 300), match.index + 300),
    });
  }
}

const tracked = await inBatches([...parcels], 10, async ([trackingNumber, allMentions]) => {
  let tracking;
  try {
    tracking = await tools.trackParcel({ trackingNumber });
  } catch (error) {
    tracking = { status: "not_found", error: error.message };
  }

  const genuine = allMentions.filter((mention) => !mention.spam);
  const mentions = genuine.length > 0 ? genuine : allMentions;
  const shopMentions = mentions.filter((mention) => !mention.royalMail);
  const senderName = (mention) => mention.from.name || mention.from.address;
  const [shop] = shopMentions;

  return {
    onlyInSpam: genuine.length === 0,
    parcel: {
      shop: shop ? senderName(shop) : null,
      trackingNumber,
      status: tracking.status,
      expectedOn: tracking.expectedOn ?? null,
      lastEvent: tracking.lastEvent ?? null,
      ...(tracking.error ? { trackingError: tracking.error } : {}),
      ...(shop
        ? {
            shopAddress: shop.from.address,
            subject: shop.subject,
            otherSenders: [...new Set(shopMentions.map(senderName))].filter((name) => name !== senderName(shop)),
          }
        : // Only Royal Mail wrote about this parcel. The text may name the shop.
          { royalMailTexts: mentions.slice(0, 2).map(({ subject, excerpt }) => ({ subject, excerpt })) }),
    },
  };
});

const open = tracked.filter(({ parcel }) => parcel.status !== "delivered");

return {
  emailsRead: emails.length,
  parcelsFound: tracked.length,
  alreadyDelivered: tracked.length - open.length,
  parcels: open.filter(({ onlyInSpam }) => !onlyInSpam).map(({ parcel }) => parcel),
  onlyInSpam: open.filter(({ onlyInSpam }) => onlyInSpam).map(({ parcel }) => parcel),
};
