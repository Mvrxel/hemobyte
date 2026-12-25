const today = Date.parse("2026-10-05");
const DAY = 24 * 60 * 60 * 1000;

const { accounts } = await tools.listAccounts({ owner: "me", status: "customer" });

const quiet = accounts
  .map((a) => ({
    name: a.name,
    city: a.city,
    annualValue: a.annualValue,
    renewsOn: a.renewsOn,
    lastContactOn: a.lastContactOn,
    lastContactType: a.lastContactType,
    daysSinceContact: a.lastContactOn ? Math.round((today - Date.parse(a.lastContactOn)) / DAY) : null,
  }))
  // Customers without any logged contact belong in the list too.
  .filter((a) => a.daysSinceContact === null || a.daysSinceContact > 90)
  .sort((a, b) => (b.annualValue ?? 0) - (a.annualValue ?? 0));

return { myCustomers: accounts.length, withoutContactForOver90Days: quiet.length, customers: quiet };
