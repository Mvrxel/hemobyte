const { departments } = await tools.listDepartments({});
const normalise = (name) => name.trim().toLowerCase();

let matches = departments.filter((d) => normalise(d.name) === "customer support");
if (matches.length === 0) matches = departments.filter((d) => normalise(d.name).includes("customer support"));
if (matches.length !== 1) {
  return {
    problem: "Could not tell which department is Customer Support",
    departments: (matches.length > 0 ? matches : departments).map((d) => d.name),
  };
}

const { contracts } = await tools.listContracts({ departmentId: matches[0].id });
const permanent = contracts.filter((c) => c.type === "permanent");
const eligible = permanent.filter((c) => c.noticeGivenOn === null);

let raises = 0;
let onMinimum = 0;
for (const c of eligible) {
  const percentRaise = c.fullTimeSalary * 0.035;
  if (percentRaise < 1200) onMinimum += 1;
  raises += (Math.max(percentRaise, 1200) * c.workingTimePercent) / 100;
}

return {
  department: matches[0].name,
  costPerYearEuros: Math.round(raises * 1.21),
  ofWhichRaisesEuros: Math.round(raises),
  peopleWithRaise: eligible.length,
  peopleOnMinimumRaise: onMinimum,
  permanentStaffLeftOutBecauseOfNotice: permanent.length - eligible.length,
};
