const TEXT =
  "This channel has been quiet since before the summer and is being archived today. If you still need it, write to collaboration@nordfunk.example.";
const QUIET_SINCE = Date.parse("2026-07-01T00:00:00Z");

const messageOf = (e) => String(e?.message ?? e);

const withRetry = async (call) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (e) {
      if (attempt === 6 || !messageOf(e).includes("service_unavailable")) throw e;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
};

// Read the whole list before archiving anything, so that the pages do not shift.
const channels = [];
let cursor;
do {
  const page = await tools.listChannels({ namePrefix: "proj-", ...(cursor ? { cursor } : {}) });
  channels.push(...page.channels);
  cursor = page.nextCursor;
} while (cursor);

const quiet = channels.filter(
  (c) => c.name.startsWith("proj-") && !c.isArchived && Date.parse(c.lastMessageAt) < QUIET_SINCE
);
const hasKeep = (c) => c.labels.some((l) => l.trim().toLowerCase() === "keep");
const targets = quiet.filter((c) => !hasKeep(c));

const archived = [];
const alreadyArchived = [];
const failed = [];

for (const c of targets) {
  let messagePosted = false;
  try {
    await withRetry(() => tools.postMessage({ channelId: c.id, text: TEXT }));
    messagePosted = true;
    await withRetry(() => tools.archiveChannel({ channelId: c.id }));
    archived.push(c.name);
  } catch (e) {
    const error = messageOf(e);
    if (!messagePosted && error.includes("channel_is_archived")) {
      alreadyArchived.push(c.name);
    } else {
      failed.push({ name: c.name, isShared: c.isShared, messagePosted, error });
    }
  }
}

return {
  projectChannelsChecked: channels.length,
  archivedCount: archived.length,
  archived,
  failed,
  archivedBySomebodyElseMeanwhile: alreadyArchived,
  quietButLeftAloneBecauseOfKeep: quiet.filter(hasKeep).map((c) => c.name),
};
