let { contracts } = await tools.searchContracts({ query: "Halvorsen Marine" });
if (contracts.length === 0) {
  ({ contracts } = await tools.searchContracts({ query: "Halvorsen" }));
}
if (contracts.length === 0) {
  return { problem: "No contract with Halvorsen Marine found" };
}

async function loadHistory(contractId) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.getChangeHistory({ contractId, page });
    all.push(...result.changes);
    page = result.nextPage;
  }
  return all;
}

const histories = await Promise.all(
  contracts.map(async (contract) => ({ contract, changes: await loadHistory(contract.id) }))
);

const describeContract = (c) => ({
  id: c.id,
  title: c.title,
  counterparty: c.counterparty,
  type: c.type,
  status: c.status,
  paymentTermsDays: c.paymentTermsDays,
});
const describeChange = (c) => ({
  changedAtUtc: c.changedAt,
  changedBy: c.changedBy.name,
  department: c.changedBy.department,
  field: c.field,
  oldValue: c.oldValue,
  newValue: c.newValue,
  comment: c.comment,
});
const days = (value) => (value === null ? null : parseInt(value, 10));
const DAY_MS = 24 * 60 * 60 * 1000;

const matches = [];
const otherPaymentTermsChanges = [];
for (const { contract, changes } of histories) {
  for (const change of changes) {
    if (change.field !== "paymentTermsDays") continue;
    if (days(change.oldValue) !== 30 || days(change.newValue) !== 60) {
      otherPaymentTermsChanges.push({ contract: contract.title, contractId: contract.id, ...describeChange(change) });
      continue;
    }
    matches.push({
      contract: describeContract(contract),
      change: describeChange(change),
      // The reason may stand with another change that the same person made around that time.
      otherChangesBySamePersonWithinADay: changes
        .filter(
          (c) =>
            c.id !== change.id &&
            c.changedBy.userId === change.changedBy.userId &&
            Math.abs(Date.parse(c.changedAt) - Date.parse(change.changedAt)) <= DAY_MS
        )
        .map(describeChange),
    });
  }
}

return {
  matches,
  otherPaymentTermsChanges,
  contractsSearched: contracts.map(describeContract),
};
