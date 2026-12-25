const CENTS = 6490;

const { accounts } = await tools.listAccounts({});
const describe = (account) => ({ name: account.name, type: account.type, holders: account.holders });

const joint = accounts.filter((account) => account.holders.length > 1);
if (joint.length === 0) {
  return { problem: "None of the accounts has more than one holder.", accounts: accounts.map(describe) };
}

// Searches a cent wider than needed and compares in whole cents, so rounding can't hide a match.
async function findAmount(accountList, from, to) {
  const perAccount = await Promise.all(
    accountList.map(async (account) => {
      const { transactions } = await tools.searchTransactions({
        accountId: account.id,
        from,
        to,
        minAmount: 64.89,
        maxAmount: 64.91,
      });
      return transactions
        .filter((t) => Math.round(Math.abs(t.amount) * 100) === CENTS)
        .map((t) => ({
          account: account.name,
          date: t.date,
          name: t.name,
          city: t.city,
          amount: t.amount,
          method: t.method,
          card: t.card,
          description: t.description,
        }));
    })
  );
  return perAccount.flat();
}

const found = await findAmount(joint, "2026-11-01", "2026-11-30");
const payments = found.filter((t) => t.amount < 0);
const result = {
  jointAccounts: joint.map(describe),
  payments,
  // For example a refund of the same amount.
  moneyInOfSameAmount: found.filter((t) => t.amount > 0),
};

// Nothing in the joint account in November: look just outside the month and in the other accounts.
if (payments.length === 0) {
  const others = accounts.filter((account) => account.holders.length <= 1);
  const [aroundNovember, otherAccounts] = await Promise.all([
    findAmount(joint, "2026-10-25", "2026-12-02"),
    findAmount(others, "2026-11-01", "2026-11-30"),
  ]);
  result.jointAccountJustOutsideNovember = aroundNovember.filter((t) => t.amount < 0);
  result.otherAccountsInNovember = otherAccounts.filter((t) => t.amount < 0);
}

return result;
