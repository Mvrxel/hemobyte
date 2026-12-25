const BACK_ON = "2026-07-26";
const MAX_ATTEMPTS = 6;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function listAllLoans(card) {
  const all = [];
  let page = 1;
  while (page) {
    const { loans, nextPage } = await tools.listLoans({ cardId: card.id, page });
    all.push(...loans);
    page = nextPage;
  }
  return all.map((loan) => ({ ...loan, holder: card.holder }));
}

async function renewWithRetry(loanId) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.renewLoan({ loanId });
    } catch (error) {
      // Only the temporary failure is worth another try, a refusal by the library is final.
      if (!/temporarily unavailable/i.test(error.message) || attempt === MAX_ATTEMPTS) throw error;
      await sleep(500 * attempt);
    }
  }
}

const { cards } = await tools.listCards({});
const loans = (await Promise.all(cards.map(listAllLoans))).flat();
const dueBeforeReturn = loans
  .filter((loan) => loan.dueOn < BACK_ON)
  .sort((a, b) => a.holder.localeCompare(b.holder) || a.dueOn.localeCompare(b.dueOn));

const renewed = [];
const notRenewed = [];
for (const loan of dueBeforeReturn) {
  const info = { title: loan.title, medium: loan.medium, card: loan.holder };
  try {
    const { dueOn } = await renewWithRetry(loan.id);
    renewed.push({ ...info, newDueOn: dueOn });
  } catch (error) {
    notRenewed.push({
      ...info,
      author: loan.author,
      dueOn: loan.dueOn,
      branch: loan.branch,
      reason: error.message,
    });
  }
}

return {
  notRenewed,
  renewed,
  notDueBeforeReturn: loans.length - dueBeforeReturn.length,
};
