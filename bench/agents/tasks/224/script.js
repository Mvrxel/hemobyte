const FROM = "2026-11-28"; // the day after his last day
const TO = "2026-12-11"; // today

const plain = (value) => (value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const { users } = await tools.listUsers({});
const searchable = (user) => plain(`${user.displayName} ${user.email}`);

const accounts = users.filter((user) => searchable(user).includes("jonas") && searchable(user).includes("pfeiffer"));
if (accounts.length === 0) {
  return {
    problem: "No account found for Jonas Pfeiffer",
    similarAccounts: users
      .filter((user) => /jonas|pf[ei]{1,2}f+er/.test(searchable(user)))
      .map(({ displayName, email, status, lastSignInAt }) => ({ displayName, email, status, lastSignInAt })),
  };
}

const accountIds = new Set(accounts.map((user) => user.id));
const events = new Map();
let cursor = null;
do {
  const result = await tools.listActivity({ from: FROM, to: TO, ...(cursor ? { cursor } : {}) });
  for (const event of result.events) {
    if (accountIds.has(event.userId)) events.set(event.id, event);
  }
  cursor = result.nextCursor;
} while (cursor);

const minute = (iso) => iso.slice(0, 16).replace("T", " ");

const result = accounts.map((account) => {
  const own = [...events.values()]
    .filter((event) => event.userId === account.id)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const signIns = own.filter((event) => event.action === "sign_in");
  const fileEvents = own.filter((event) => event.action !== "sign_in");

  const files = new Map();
  const actionCounts = {};
  for (const event of fileEvents) {
    actionCounts[event.action] = (actionCounts[event.action] ?? 0) + 1;
    const key = JSON.stringify([event.folder, event.fileName]);
    if (!files.has(key)) files.set(key, { file: event.fileName, folder: event.folder, events: [] });
    files.get(key).events.push({
      at: minute(event.at),
      action: event.action,
      ...(event.sharedWith ? { sharedWith: event.sharedWith } : {}),
      ip: event.ipAddress,
    });
  }

  return {
    name: account.displayName,
    email: account.email,
    accountStatus: account.status,
    lastSignInAt: account.lastSignInAt,
    usedOnFilesSince: fileEvents.length > 0,
    actionCounts,
    files: [...files.values()],
    signInsSince: signIns.map((event) => ({ at: minute(event.at), ip: event.ipAddress })),
  };
});

return { period: `${FROM} to ${TO}`, times: "UTC, same as Leeds time in winter", accounts: result };
