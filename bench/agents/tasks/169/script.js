const YESTERDAY = "2026-09-14"; // Monday

const [{ accounts }, ratesResult] = await Promise.all([
  tools.listBankAccounts({ status: "active" }),
  tools.getExchangeRates({ date: YESTERDAY }).catch((error) => ({ error: error.message })),
]);

const results = await Promise.all(
  accounts.map(async (account) => {
    try {
      const { balance } = await tools.getDailyBalance({ accountId: account.id, date: YESTERDAY });
      return { account, balance };
    } catch (error) {
      return { account, error: error.message };
    }
  }),
);

const describe = (a) => ({
  account: a.name,
  company: a.company,
  bank: a.bankName,
  accountNumberLast4: a.accountNumberLast4,
});
const round2 = (n) => Math.round(n * 100) / 100;

// One euro buys `rate` units of the currency.
const rateFor = (currency) => (currency === "EUR" ? 1 : ratesResult.rates?.[currency]);

const belowMinimum = [];
const noRateFor = new Set();
let totalEuros = 0;

for (const { account, balance } of results) {
  if (!balance || account.minimumBalance === null) continue;
  if (balance.closingBalance >= account.minimumBalance) continue;

  const missing = account.minimumBalance - balance.closingBalance;
  const rate = rateFor(account.currency);
  if (rate) totalEuros += missing / rate;
  else noRateFor.add(account.currency);

  belowMinimum.push({
    ...describe(account),
    currency: account.currency,
    closingBalance: balance.closingBalance,
    minimumBalance: account.minimumBalance,
    missing: round2(missing),
    missingEuros: rate ? round2(missing / rate) : null,
  });
}
belowMinimum.sort((a, b) => (b.missingEuros ?? Infinity) - (a.missingEuros ?? Infinity));

return {
  date: YESTERDAY,
  accountsChecked: accounts.length,
  belowMinimum,
  totalMissingEuros: Math.round(totalEuros),
  // If not empty, the total does not include the accounts in these currencies.
  currenciesWithoutRate: [...noRateFor],
  exchangeRateError: ratesResult.error ?? null,
  statementNotReceived: results
    .filter((r) => r.error === undefined && !r.balance)
    .map((r) => ({ ...describe(r.account), hasMinimumBalance: r.account.minimumBalance !== null })),
  couldNotBeRead: results
    .filter((r) => r.error !== undefined)
    .map((r) => ({ ...describe(r.account), error: r.error })),
};
