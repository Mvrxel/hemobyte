const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const pause = (ms) =>
  typeof setTimeout === "function" ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

const findPerson = async (fullName, mustBeActive) => {
  const { users } = await tools.findUsers({ name: fullName.split(" ").pop() });
  let hits = users.filter((u) => plain(u.name) === plain(fullName));
  if (mustBeActive || hits.length > 1) hits = hits.filter((u) => u.active);
  return hits.length === 1 ? { user: hits[0] } : { problem: { name: fullName, matching: hits.length, usersFound: users } };
};

const people = await Promise.all([
  findPerson("Martin Oyelaran", false),
  findPerson("Ines Duarte", true),
  findPerson("Gareth Pugh", true),
]);
const problems = people.filter((p) => p.problem).map((p) => p.problem);
if (problems.length > 0) {
  return { nothingChanged: true, reason: "Not exactly one matching user for these names", problems };
}
const [martin, ines, gareth] = people.map((p) => p.user);

// Read the complete list before moving anything: moved accounts drop out of it and would shift the pages.
const accounts = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listAccounts({ ownerId: martin.id, status: "active", page });
  for (const account of result.accounts) accounts.set(account.id, account);
  page = result.nextPage;
}

const move = async (accountId, newOwnerId) => {
  const maxAttempts = 8;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.changeAccountOwner({ accountId, newOwnerId, moveOpenTasks: true });
    } catch (error) {
      const busy = String(error?.message ?? error).includes("Service temporarily unavailable");
      if (!busy || attempt === maxAttempts) throw error;
      await pause(500 * attempt);
    }
  }
};

const moved = [];
const notMoved = [];
for (const account of accounts.values()) {
  const newOwner = account.sector === "public" ? ines : gareth;
  try {
    const result = await move(account.id, newOwner.id);
    moved.push({ account, newOwner, tasksMoved: result.tasksMoved });
  } catch (error) {
    notMoved.push({
      customer: account.name,
      city: account.city,
      sector: account.sector,
      shouldGoTo: newOwner.name,
      openTasks: account.openTaskCount,
      reason: String(error?.message ?? error),
    });
  }
}

const report = [];
for (const newOwner of [ines, gareth]) {
  const taken = moved.filter((m) => m.newOwner === newOwner);
  const names = taken.map((m) => m.account.name).sort((a, b) => a.localeCompare(b));
  const entry = {
    newOwner: newOwner.name,
    customers: names,
    customerCount: names.length,
    tasksMoved: taken.reduce((sum, m) => sum + m.tasksMoved, 0),
    message: "not sent, no customers moved",
  };
  if (names.length > 0) {
    const one = names.length === 1;
    const text = [
      `Hi ${newOwner.name.split(" ")[0]},`,
      "",
      `Martin Oyelaran is leaving us on Friday, 10 July. You have taken over ${one ? "this customer" : `these ${names.length} customers`} from him:`,
      "",
      ...names.map((name) => `- ${name}`),
      "",
      `Any open tasks he had for ${one ? "this customer" : "these customers"} are now yours as well.`,
    ].join("\n");
    try {
      const sent = await tools.sendMessage({
        toUserId: newOwner.id,
        subject: `${one ? "Customer" : "Customers"} you have taken over from Martin Oyelaran`,
        text,
      });
      entry.message = sent.status;
    } catch (error) {
      entry.message = `failed: ${String(error?.message ?? error)}`;
    }
  }
  report.push(entry);
}

return {
  activeCustomersOfMartin: accounts.size,
  moved: report,
  notMoved,
};
