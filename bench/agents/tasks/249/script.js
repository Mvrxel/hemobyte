const now = Date.parse("2026-06-18T07:55:00Z");
const cutoff = now - 30 * 24 * 60 * 60 * 1000;

const promotions = [];
let pageToken = null;
do {
  const result = await tools.listMessages({
    folder: "inbox",
    category: "promotions",
    ...(pageToken ? { pageToken } : {}),
  });
  promotions.push(...result.messages);
  pageToken = result.nextPageToken;
} while (pageToken);

const old = promotions.filter((m) => new Date(m.receivedAt).getTime() < cutoff);
const toMove = old.filter((m) => !m.starred && m.attachmentCount === 0);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const moveBatch = async (ids) => {
  const maxTries = 8;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.moveMessages({ ids, to: "archive" });
    } catch (error) {
      const busy = /busy/i.test(String((error && error.message) || error));
      if (!busy || attempt === maxTries) throw error;
      await wait(Math.min(500 * 2 ** (attempt - 1), 8000));
    }
  }
};

const moved = [];
let movedCount = 0;
const failures = [];
for (let i = 0; i < toMove.length; i += 50) {
  const batch = toMove.slice(i, i + 50);
  try {
    const result = await moveBatch(batch.map((m) => m.id));
    movedCount += result.movedCount;
    moved.push(...batch);
  } catch (error) {
    failures.push({ messageCount: batch.length, error: String((error && error.message) || error) });
  }
}

// A sender is an address; the display name can vary between messages.
const senders = new Map();
for (const message of moved) {
  const email = message.from.email.trim().toLowerCase();
  const sender = senders.get(email) ?? { name: message.from.name, email, count: 0 };
  sender.count++;
  senders.set(email, sender);
}

return {
  movedCount,
  topSenders: [...senders.values()].sort((a, b) => b.count - a.count).slice(0, 5),
  senderCount: senders.size,
  oldPromotionsLeftInInbox: {
    starredOrWithAttachment: old.length - toMove.length,
    couldNotBeMoved: toMove.length - moved.length,
  },
  failures,
};
