const CLAIMED_PENCE = 21000 * 100;

const toPence = (pounds) => Math.round(pounds * 100);
const money = (pence) => `${pence < 0 ? "-" : ""}£${(Math.abs(pence) / 100).toFixed(2)}`;
const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

const { contracts } = await tools.listContracts({});
const withMarek = contracts.filter(
  (c) => c.status !== "cancelled" && [c.contactName, c.company].some((name) => /marek/i.test(name ?? ""))
);
const extension = withMarek.filter((c) => /extension/i.test(c.work));
const matches = extension.length > 0 ? extension : withMarek;
if (matches.length === 0) {
  return {
    problem: "Found no contract with Marek.",
    contracts: contracts.map(({ company, contactName, work, status, signedOn }) => ({
      company,
      contactName,
      work,
      status,
      signedOn,
    })),
  };
}

// Normally one contract; if several fit, each gets its own figures.
const results = await Promise.all(
  matches.map(async (contract) => {
    const [{ changeOrders }, { payments }] = await Promise.all([
      tools.listChangeOrders({ contractId: contract.id }),
      tools.listPayments({ contractId: contract.id }),
    ]);

    const withVat = (pence) => pence + Math.round((pence * contract.vatPercent) / 100);
    const describeChange = (change) => ({
      number: change.number,
      description: change.description,
      beforeVat: money(toPence(change.amountBeforeVat)),
      includingVat: money(withVat(toPence(change.amountBeforeVat))),
    });
    const describePayment = (payment) => ({
      paidOn: payment.paidOn,
      amount: money(toPence(payment.amount)),
      reference: payment.reference,
    });

    const approved = changeOrders.filter((change) => change.status === "approved");
    const completed = payments.filter((payment) => payment.status === "completed");

    const contractPrice = toPence(contract.priceBeforeVat);
    const extras = sum(approved.map((change) => toPence(change.amountBeforeVat)));
    const finalBeforeVat = contractPrice + extras;
    const finalPrice = withVat(finalBeforeVat);
    const retention = Math.round((finalPrice * contract.retentionPercent) / 100);
    const paid = sum(completed.map((payment) => toPence(payment.amount)));

    // Below zero if more than the price without the retention has been paid already.
    const balanceNow = finalPrice - retention - paid;
    const oweNow = Math.max(0, balanceNow);
    const afterSnags = finalPrice - paid - oweNow;

    return {
      contract: {
        company: contract.company,
        contactName: contract.contactName,
        work: contract.work,
        signedOn: contract.signedOn,
        status: contract.status,
      },
      oweNow: money(oweNow),
      leftOnceSnagsAreFixed: money(afterSnags),
      marekClaims: money(CLAIMED_PENCE),
      claimMinusOweNow: money(CLAIMED_PENCE - oweNow),
      calculation: {
        contractPriceBeforeVat: money(contractPrice),
        approvedExtrasBeforeVat: money(extras),
        finalPriceBeforeVat: money(finalBeforeVat),
        vatPercent: contract.vatPercent,
        finalPriceIncludingVat: money(finalPrice),
        retentionPercent: contract.retentionPercent,
        retention: money(retention),
        alreadyPaid: money(paid),
        balanceNowAfterRetention: money(balanceNow),
      },
      approvedExtras: approved.map(describeChange),
      notAgreedExtras: changeOrders
        .filter((change) => change.status !== "approved")
        .map((change) => ({ ...describeChange(change), status: change.status })),
      completedPayments: completed.map(describePayment),
      failedPayments: payments.filter((payment) => payment.status === "failed").map(describePayment),
    };
  })
);

return { severalContractsFit: results.length > 1, results };
