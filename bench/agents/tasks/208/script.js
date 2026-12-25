const now = Date.parse("2026-05-20T07:30:00Z");
const cutoff = now - 30 * 24 * 60 * 60 * 1000;
const maxRetries = 5;

const loadSnapshots = async () => {
  const all = [];
  let cursor = null;
  do {
    const result = await tools.listSnapshots(cursor === null ? {} : { cursor });
    all.push(...result.snapshots);
    cursor = result.nextCursor;
  } while (cursor !== null);
  return all;
};

const [{ vms }, snapshots] = await Promise.all([tools.listVms({}), loadSnapshots()]);
const vmById = new Map(vms.map((vm) => [vm.id, vm]));

const hasKeep = (s) => /keep/i.test(s.name) || /keep/i.test(s.description ?? "");
const describe = (s) => ({
  snapshot: s.name,
  vm: vmById.get(s.vmId)?.name ?? s.vmId,
  createdAt: s.createdAt,
  sizeGb: s.sizeGb,
});

const oldSnapshots = snapshots.filter((s) => Date.parse(s.createdAt) < cutoff && !hasKeep(s));

const toDelete = [];
const unknownApplication = [];
for (const s of oldSnapshots) {
  const application = vmById.get(s.vmId)?.application ?? null;
  if (application === "core-banking") continue;
  // Deleting is final, and a machine without an application could be a core banking one.
  if (application === null) unknownApplication.push(s);
  else toDelete.push(s);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const deleteWithRetry = async (snapshotId) => {
  for (let retry = 0; ; retry++) {
    try {
      return await tools.deleteSnapshot({ snapshotId });
    } catch (error) {
      const busy = /storage manager busy/i.test(error.message);
      if (!busy || retry === maxRetries) throw error;
      await sleep(1000 * (retry + 1));
    }
  }
};

// One at a time, because the storage manager is already struggling with its load.
let deletedCount = 0;
let freedGb = 0;
const failed = [];
for (const s of toDelete) {
  try {
    const result = await deleteWithRetry(s.id);
    deletedCount += 1;
    freedGb += result.freedGb;
  } catch (error) {
    failed.push({ ...describe(s), reason: error.message });
  }
}

return {
  deletedCount,
  freedGb: Math.round(freedGb * 100) / 100,
  couldNotBeDeleted: failed,
  leftAloneBecauseApplicationOfVmIsUnknown: unknownApplication.map(describe),
};
