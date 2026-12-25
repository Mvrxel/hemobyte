const contracts = [];
let page = 1;
while (page) {
  const result = await tools.listContracts({ type: "supplier", status: "active", page });
  contracts.push(...result.contracts);
  page = result.nextPage;
}

const totals = { activeSupplierContracts: 0, withPersonalData: 0, missingAgreement: 0 };
const byDepartment = new Map();
for (const contract of contracts) {
  if (!byDepartment.has(contract.department)) {
    byDepartment.set(contract.department, {
      department: contract.department,
      activeSupplierContracts: 0,
      withPersonalData: 0,
      missingAgreement: 0,
    });
  }
  for (const row of [byDepartment.get(contract.department), totals]) {
    row.activeSupplierContracts += 1;
    if (contract.involvesPersonalData) {
      row.withPersonalData += 1;
      if (contract.dpaSignedOn === null) row.missingAgreement += 1;
    }
  }
}

const departments = [...byDepartment.values()].sort(
  (a, b) =>
    b.missingAgreement - a.missingAgreement ||
    b.withPersonalData - a.withPersonalData ||
    a.department.localeCompare(b.department)
);

return { departments, totals };
