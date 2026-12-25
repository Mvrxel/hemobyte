const invoice = await tools.getInvoice({ invoiceNumber: "MF-20871" });
const { letters } = await tools.listEngagementLetters({ firmId: invoice.firmId });
const match = letters.find((l) => l.matterId === invoice.matterId);
if (!match) {
  return {
    problem: "There is no engagement letter with this firm for the matter on the invoice.",
    firm: invoice.firmName,
    matter: invoice.matterName,
    letters,
  };
}
const letter = await tools.getEngagementLetter({ id: match.id });

// toFixed removes floating point noise before rounding to whole pence
const toPence = (pounds) => Math.round(Number((pounds * 100).toFixed(4)));
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

const checked = invoice.timeEntries.map((entry) => {
  const chargedPence = toPence(entry.amount);

  if (letter.notChargeable.includes(entry.activity)) {
    return { entry, chargedPence, payableRate: 0, correctPence: 0, reasons: [`"${entry.activity}" may not be charged at all`] };
  }

  const agreed = letter.rates
    .filter(
      (r) =>
        r.grade === entry.grade &&
        r.validFrom <= entry.date &&
        (r.validTo === null || entry.date <= r.validTo)
    )
    .sort((a, b) => b.validFrom.localeCompare(a.validFrom))[0];
  if (!agreed) {
    return { entry, chargedPence, payableRate: null, correctPence: null, reasons: [`no agreed rate for ${entry.grade} on ${entry.date}`] };
  }

  const isTravel = entry.activity === "travel";
  const payableRate = isTravel ? (agreed.hourlyRate * letter.travelTimePercent) / 100 : agreed.hourlyRate;
  const correctPence = toPence(entry.hours * payableRate);

  const reasons = [];
  if (Math.abs(entry.rate - payableRate) > 0.004) {
    reasons.push(
      `charged at ${entry.rate} an hour, payable is ${payableRate}` +
        (isTravel ? ` (travel is paid at ${letter.travelTimePercent}% of ${agreed.hourlyRate})` : "")
    );
  }
  if (toPence(entry.hours * entry.rate) !== chargedPence) {
    reasons.push("the amount is not hours times rate");
  }
  return { entry, chargedPence, payableRate, correctPence, reasons };
});

const describe = ({ entry, chargedPence, payableRate, correctPence, reasons }) => ({
  line: entry.line,
  date: entry.date,
  lawyer: entry.lawyer,
  grade: entry.grade,
  activity: entry.activity,
  narrative: entry.narrative,
  hours: entry.hours,
  chargedRate: entry.rate,
  chargedAmount: chargedPence / 100,
  payableRate,
  correctAmount: correctPence === null ? null : correctPence / 100,
  overcharged: correctPence === null ? null : (chargedPence - correctPence) / 100,
  reasons,
});

const wrongLines = checked.filter((c) => c.correctPence !== null && c.correctPence !== c.chargedPence);
const linesWithoutAgreedRate = checked.filter((c) => c.correctPence === null);

const expensesPence = sum(invoice.expenses.map((e) => toPence(e.amount)));
const chargedFeesPence = sum(checked.map((c) => c.chargedPence));
// Lines without an agreed rate stay in at the charged amount and are reported separately
const correctFeesPence = sum(checked.map((c) => c.correctPence ?? c.chargedPence));
const capPence = letter.feeCap === null ? null : toPence(letter.feeCap);
const capReduces = capPence !== null && correctFeesPence > capPence;
const payableFeesPence = capReduces ? capPence : correctFeesPence;

return {
  invoice: {
    number: invoice.number,
    firm: invoice.firmName,
    matter: invoice.matterName,
    issuedOn: invoice.issuedOn,
    status: invoice.status,
  },
  engagementLetter: {
    id: letter.id,
    matter: letter.matterName,
    signedOn: letter.signedOn,
    travelTimePercent: letter.travelTimePercent,
    notChargeable: letter.notChargeable,
  },
  linesChecked: checked.length,
  wrongLines: wrongLines.map(describe),
  linesWithoutAgreedRate: linesWithoutAgreedRate.map(describe),
  totalsBeforeVat: {
    invoiced: invoice.netTotal,
    invoicedFees: chargedFeesPence / 100,
    expenses: expensesPence / 100,
    correctFeesFromLines: correctFeesPence / 100,
    payableFees: payableFeesPence / 100,
    shouldBe: (payableFeesPence + expensesPence) / 100,
    tooMuch: (toPence(invoice.netTotal) - payableFeesPence - expensesPence) / 100,
  },
  feeCap: {
    amount: letter.feeCap,
    reducesThisInvoice: capReduces,
    note:
      letter.feeCap === null
        ? "No cap agreed."
        : "The cap is for the whole matter. Only this invoice was compared with it; earlier invoices on the matter are not known here.",
  },
};
