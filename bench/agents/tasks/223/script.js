const KEEP_NEWEST = 3;

const errorText = (error) => String(error?.message ?? error);
const roundGb = (gb) => Math.round(gb * 100) / 100;
const sumGb = (snapshots) => roundGb(snapshots.reduce((sum, snapshot) => sum + snapshot.sizeGb, 0));

async function sleep(ms) {
  if (typeof setTimeout === "function") {
    await new Promise((resolve) => setTimeout(resolve, ms));
  } else {
    const end = Date.now() + ms;
    while (Date.now() < end) {}
  }
}

async function deleteWithRetry(snapshotId) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.deleteSnapshot({ snapshotId });
    } catch (error) {
      if (attempt >= 7 || !/^busy:/i.test(errorText(error))) throw error;
      await sleep(Math.min(500 * 2 ** (attempt - 1), 8000));
    }
  }
}

// Read every page before deleting anything, so that the pages don't shift.
const { servers } = await tools.listServers({});
const snapshotsById = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listSnapshots({ page });
  for (const snapshot of result.snapshots) snapshotsById.set(snapshot.id, snapshot);
  page = result.nextPage;
}

const byServer = new Map();
for (const snapshot of snapshotsById.values()) {
  if (!byServer.has(snapshot.serverId)) byServer.set(snapshot.serverId, []);
  byServer.get(snapshot.serverId).push(snapshot);
}

const serverNames = new Map(servers.map((server) => [server.id, server.name]));
const deleted = [];
const failed = [];
const perServer = [];

for (const [serverId, snapshots] of byServer) {
  const server = serverNames.get(serverId) ?? `${serverId} (server no longer in the account)`;
  snapshots.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const toDelete = snapshots.slice(KEEP_NEWEST).filter((snapshot) => !snapshot.protected);

  const deletedHere = [];
  for (const snapshot of toDelete) {
    try {
      await deleteWithRetry(snapshot.id);
      deletedHere.push(snapshot);
    } catch (error) {
      failed.push({
        server,
        snapshotId: snapshot.id,
        createdAt: snapshot.createdAt,
        sizeGb: snapshot.sizeGb,
        error: errorText(error),
      });
    }
  }
  deleted.push(...deletedHere);

  perServer.push({
    server,
    deleted: deletedHere.length,
    freedGb: sumGb(deletedHere),
    notDeleted: snapshots.length - deletedHere.length,
    olderKeptBecauseProtected: snapshots.slice(KEEP_NEWEST).filter((snapshot) => snapshot.protected).length,
  });
}

return {
  freedGb: sumGb(deleted),
  deletedCount: deleted.length,
  snapshotsBefore: snapshotsById.size,
  gbBefore: sumGb([...snapshotsById.values()]),
  perServer,
  failed,
};
