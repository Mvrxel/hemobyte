const today = "2026-02-10";
const plannedOrder = 18000;
// The search needs every word to match, so look for each likely word on its own.
const words = ["furniture", "desk", "chair", "seating", "workstation"];

async function searchAll(filters) {
  const results = await Promise.all(words.map((query) => tools.searchContracts({ query, ...filters })));
  const byId = new Map();
  for (const contract of results.flatMap((result) => result.contracts)) byId.set(contract.id, contract);
  return [...byId.values()];
}

const running = (await searchAll({ type: "framework", status: "active" })).filter(
  (contract) => contract.startDate <= today && contract.endDate >= today
);
const details = await Promise.all(running.map((contract) => tools.getContract({ id: contract.id })));

const frameworks = details
  .map((contract) => {
    const text = `${contract.title} ${contract.description}`;
    const remaining =
      contract.maximumValue === null
        ? null
        : Math.round((contract.maximumValue - contract.orderedValue) * 100) / 100;
    return {
      reference: contract.reference,
      title: contract.title,
      description: contract.description,
      category: contract.category,
      supplierName: contract.supplierName,
      startDate: contract.startDate,
      endDate: contract.endDate,
      maximumValue: contract.maximumValue,
      orderedValue: contract.orderedValue,
      // null means that no maximum was agreed
      remaining,
      enoughForPlannedOrder: remaining === null || remaining >= plannedOrder,
      mentionsDesks: /desk|workstation/i.test(text),
      mentionsChairs: /chair|seating/i.test(text),
      contractManager: contract.contractManager,
    };
  })
  .sort(
    (a, b) =>
      Number(b.mentionsDesks) + Number(b.mentionsChairs) - Number(a.mentionsDesks) - Number(a.mentionsChairs) ||
      Number(b.category === "furniture") - Number(a.category === "furniture")
  );

const hasLikelyMatch = frameworks.some(
  (framework) => framework.category === "furniture" || (framework.mentionsDesks && framework.mentionsChairs)
);

return {
  frameworks,
  // Without a likely match, show what else is on the register: drafts, expired agreements and single contracts.
  otherContracts: hasLikelyMatch ? [] : await searchAll({}),
};
