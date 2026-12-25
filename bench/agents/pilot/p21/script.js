const FROM = "2026-11-01";
const TO = "2026-11-30";
const HANDLING_PERCENT = 8;
const VAT_PERCENT = 20;

const toPence = (pounds) => Math.round(pounds * 100);
const toPounds = (pence) => pence / 100;
const toHours = (minutes) => Math.round((minutes / 60) * 100) / 100;

async function listNovemberEntries(projectId) {
  const all = [];
  let page = 1;
  while (page) {
    const { entries, nextPage } = await tools.listTimeEntries({ projectId, from: FROM, to: TO, page });
    all.push(...entries);
    page = nextPage;
  }
  return all;
}

async function calculateBill(project) {
  const projectId = project.id;
  const [{ members }, { expenses }, entries] = await Promise.all([
    tools.listProjectMembers({ projectId }),
    tools.listProjectExpenses({ projectId }),
    listNovemberEntries(projectId),
  ]);

  const minutesByUser = new Map();
  for (const entry of entries) {
    if (!entry.billable) continue;
    minutesByUser.set(entry.userId, (minutesByUser.get(entry.userId) ?? 0) + entry.minutes);
  }

  const memberById = new Map(members.map((m) => [m.userId, m]));
  const people = [];
  const hoursWithoutRate = [];
  let billedMinutes = 0;
  let labourPence = 0;
  for (const [userId, minutes] of minutesByUser) {
    const member = memberById.get(userId);
    if (!member) {
      hoursWithoutRate.push({ userId, hours: toHours(minutes) });
      continue;
    }
    const pence = Math.round((minutes * toPence(member.hourlyRate)) / 60);
    billedMinutes += minutes;
    labourPence += pence;
    people.push({
      name: member.name,
      hours: toHours(minutes),
      hourlyRate: member.hourlyRate,
      amount: toPounds(pence),
    });
  }

  const billableExpenses = expenses.filter((e) => e.billable && e.date >= FROM && e.date <= TO);
  const expensesPence = billableExpenses.reduce((sum, e) => sum + toPence(e.amount), 0);
  const handlingPence = Math.round((expensesPence * HANDLING_PERCENT) / 100);
  const netPence = labourPence + expensesPence + handlingPence;
  const vatPence = Math.round((netPence * VAT_PERCENT) / 100);

  return {
    project: project.name,
    client: project.client.name,
    status: project.status,
    people,
    totalHours: toHours(billedMinutes),
    hoursAmount: toPounds(labourPence),
    expenses: billableExpenses.map((e) => ({ date: e.date, description: e.description, amount: e.amount })),
    expensesAtCost: toPounds(expensesPence),
    handlingFee: toPounds(handlingPence),
    expensesWithHandlingFee: toPounds(expensesPence + handlingPence),
    netTotal: toPounds(netPence),
    vat: toPounds(vatPence),
    total: toPounds(netPence + vatPence),
    // Billable time of people without a rate on the project. It is not part of the total.
    hoursWithoutRate,
  };
}

const { projects } = await tools.searchProjects({ query: "Fenwick Hale" });
const showroomProjects = projects.filter((p) => /showroom/i.test(p.name));
const refitProjects = showroomProjects.filter((p) => /refit/i.test(p.name));
const matches = refitProjects.length > 0 ? refitProjects : showroomProjects;

if (matches.length === 0) {
  return {
    error: "No showroom project found for Fenwick & Hale",
    projectsFound: projects.map((p) => ({ name: p.name, client: p.client.name, status: p.status })),
  };
}

// Normally one project. If several match, each gets its own bill.
return { period: { from: FROM, to: TO }, bills: await Promise.all(matches.map(calculateBill)) };
