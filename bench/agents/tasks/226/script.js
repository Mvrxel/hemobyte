const YEAR = 2026;
const NOV_START = "2026-11-01";
const NOV_END = "2026-11-30";
const VAT_RATE = 0.2;

const toCents = (euros) => Math.round(euros * 100);
const nextDay = (day) => new Date(Date.parse(`${day}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);

const [{ projects }, { people }] = await Promise.all([tools.listProjects({}), tools.listExternalStaff({})]);

const matches = projects.filter((project) => /\be[\s_‐-―-]?invoic|electronic\s+invoic/i.test(project.name));
if (matches.length === 0) {
  return {
    problem: "No project with e-invoicing in its name",
    projects: projects.map(({ name, status }) => ({ name, status })),
  };
}

const externals = new Map(people.map((person) => [person.personId, person]));
const cost = (entry) => (entry.hours * externals.get(entry.personId).dayRate) / 8;
const sumCost = (entries) => entries.reduce((sum, entry) => sum + cost(entry), 0);
const sumHours = (entries) => entries.reduce((sum, entry) => sum + entry.hours, 0);

async function readEntries(projectId, from, to) {
  const entries = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listTimesheetEntries({ projectId, from, to, page });
    for (const entry of result.entries) entries.set(entry.id, entry);
    page = result.nextPage;
  }
  return [...entries.values()];
}

async function analyse(project) {
  let budgetLine = null;
  let budgetProblem = null;
  try {
    const budget = await tools.getProjectBudget({ projectId: project.id, year: YEAR });
    budgetLine = budget.lines.find((line) => line.category === "external_staff") ?? null;
    if (!budgetLine) budgetProblem = "The budget has no line for external staff";
  } catch (error) {
    budgetProblem = String(error?.message ?? error);
  }

  // `spent` only reaches up to `spentUntil`. Everything after that day up to the end of November comes from the timesheets.
  const spentUntil = budgetLine ? budgetLine.spentUntil.slice(0, 10) : null;
  const firstOpenDay = spentUntil ? nextDay(spentUntil) : NOV_START;
  const from = firstOpenDay < NOV_START ? firstOpenDay : NOV_START;

  const external = (await readEntries(project.id, from, NOV_END)).filter((entry) => externals.has(entry.personId));
  const approved = external.filter((entry) => entry.status === "approved");
  const november = approved.filter((entry) => entry.date >= NOV_START);
  const waiting = external.filter((entry) => entry.status === "submitted" && entry.date >= NOV_START);

  const bySupplier = new Map();
  for (const entry of november) {
    const { supplier } = externals.get(entry.personId);
    if (!bySupplier.has(supplier)) bySupplier.set(supplier, []);
    bySupplier.get(supplier).push(entry);
  }

  // Rounded to cents per supplier, so that the table adds up to the total.
  const rows = [...bySupplier]
    .map(([supplier, entries]) => {
      const net = toCents(sumCost(entries));
      return { supplier, hours: sumHours(entries), net, gross: net + Math.round(net * VAT_RATE) };
    })
    .sort((a, b) => b.net - a.net);
  const totalNet = rows.reduce((sum, row) => sum + row.net, 0);
  const totalGross = rows.reduce((sum, row) => sum + row.gross, 0);

  let budget = { problem: budgetProblem };
  if (budgetLine) {
    const notYetInSpent = approved.filter((entry) => entry.date > spentUntil);
    const beforeNovember = notYetInSpent.filter((entry) => entry.date < NOV_START);
    const novemberPart = notYetInSpent.filter((entry) => entry.date >= NOV_START);
    // If all of November is still to be added, this is exactly the total of the table above.
    const novemberCents = spentUntil < NOV_START ? totalNet : toCents(sumCost(novemberPart));
    const beforeCents = toCents(sumCost(beforeNovember));
    const leftCents = toCents(budgetLine.planned) - toCents(budgetLine.spent) - beforeCents - novemberCents;
    budget = {
      plannedForYear: budgetLine.planned,
      spentAccordingToBudget: budgetLine.spent,
      spentUntil,
      addedFromTimesheetsBeforeNovember: beforeCents / 100,
      addedFromTimesheetsForNovember: novemberCents / 100,
      leftWithoutVat: leftCents / 100,
      ...(spentUntil > NOV_END ? { note: `The spent amount already includes December up to ${spentUntil}` } : {}),
    };
  }

  return {
    project: project.name,
    projectStatus: project.status,
    november: {
      suppliers: rows.map((row) => ({
        supplier: row.supplier,
        approvedHours: row.hours,
        withoutVat: row.net / 100,
        withVat: row.gross / 100,
      })),
      totalWithoutVat: totalNet / 100,
      totalWithVat: totalGross / 100,
    },
    novemberWaitingForApprovalNotCounted: {
      hours: sumHours(waiting),
      withoutVat: toCents(sumCost(waiting)) / 100,
    },
    externalStaffBudget: budget,
  };
}

return { currency: "EUR", projects: await Promise.all(matches.map(analyse)) };
