const INVOICE_NUMBER = "HR-2026-0387";
const PERIOD_FROM = "2026-07-01";
const PERIOD_TO = "2026-09-30";
const TODAY = "2026-10-19";

// All sums are done in whole pence.
const toPence = (pounds) => Math.round(pounds * 100);
const toPounds = (pence) => pence / 100;
const gbp = (pence) => "£" + (pence / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const addMonths = (day, months) => {
  const [y, m, d] = day.slice(0, 10).split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
};

const [{ agencies }, invoice, { hires }] = await Promise.all([
  tools.listAgencies({}),
  tools.getInvoice({ invoiceNumber: INVOICE_NUMBER }),
  tools.listHires({ startedFrom: PERIOD_FROM, startedTo: PERIOD_TO }),
]);

const agency = agencies.find((a) => a.id === invoice.agencyId) ?? null;

// Lines can be about people who did not start in the period. Look those up in a wider range.
const idsInPeriod = new Set(hires.map((h) => h.employeeId));
let otherHires = [];
if (invoice.lines.some((l) => !idsInPeriod.has(l.employeeId))) {
  const wide = await tools.listHires({ startedFrom: "2000-01-01", startedTo: "2026-12-31" });
  otherHires = wide.hires.filter((h) => !idsInPeriod.has(h.employeeId));
}

const feeFor = (hire) => {
  const rate = hire.annualSalary >= 60000 ? 22 : 18;
  const threeMonthsOn = addMonths(hire.startedOn, 3);
  const leftEarly = hire.leftOn !== null && hire.leftOn < threeMonthsOn;
  const full = Math.round(hire.annualSalary * rate); // pounds * percent = pence
  return { rate, threeMonthsOn, leftEarly, full, due: leftEarly ? Math.round(full / 2) : full };
};

const isTheirs = (h) => h.channel === "agency" && h.agencyId === invoice.agencyId;
const eligible = hires.filter(isTheirs);
const eligibleById = new Map(eligible.map((h) => [h.employeeId, h]));
const same = (a, b) => Math.abs(a - b) <= 1;

const whyNothingIsDue = (employeeId) => {
  const hire =
    hires.find((h) => h.employeeId === employeeId) ??
    otherHires.find((h) => h.employeeId === employeeId && isTheirs(h)) ??
    otherHires.find((h) => h.employeeId === employeeId);
  if (!hire) return { hire: null, reason: "No hire with this employee number in our records" };
  if (hire.channel !== "agency") {
    return { hire, reason: `Not found by an agency, our records say: ${hire.channel}` };
  }
  if (hire.agencyId !== invoice.agencyId) {
    const other = agencies.find((a) => a.id === hire.agencyId);
    return { hire, reason: `Found by another agency: ${other ? other.name : hire.agencyId}` };
  }
  return {
    hire,
    reason: `Found by them, but started on ${hire.startedOn}, outside July to September. The fee under our deal would be ${gbp(feeFor(hire).due)} net if it has not been billed before`,
  };
};

const whyAmountIsWrong = (hire, billed) => {
  const fee = feeFor(hire);
  const otherRate = fee.rate === 22 ? 18 : 22;
  const otherFull = Math.round(hire.annualSalary * otherRate);
  const salary = gbp(toPence(hire.annualSalary));
  const left = `left on ${hire.leftOn}, within three months of starting on ${hire.startedOn}, so only half the fee is due`;
  const wrongRate = `Charged at ${otherRate}% instead of ${fee.rate}% for a salary of ${salary}`;
  if (fee.leftEarly && same(billed, fee.full)) return `Full fee charged, but the person ${left}`;
  if (fee.leftEarly && same(billed, otherFull)) return `${wrongRate}, and the person ${left}`;
  if (fee.leftEarly && same(billed, otherFull / 2)) return wrongRate;
  if (!fee.leftEarly && same(billed, otherFull)) return wrongRate;
  if (!fee.leftEarly && same(billed, fee.full / 2)) {
    return `Only half the fee charged, but the person did not leave within three months`;
  }
  const text = `Amount does not fit the salary of ${salary} in the contract (${fee.rate}%${fee.leftEarly ? ", halved" : ""})`;
  const guesses = [18, 22]
    .flatMap((rate) => [
      { rate, half: false, salary: billed / rate },
      { rate, half: true, salary: (billed * 2) / rate },
    ])
    .filter((g) => (g.salary >= 60000 ? 22 : 18) === g.rate)
    .filter((g) => g.half === fee.leftEarly || fee.leftEarly)
    .map((g) => `${g.rate}%${g.half ? ", halved," : ""} of ${gbp(toPence(g.salary))}`);
  return guesses.length > 0 ? `${text}. It would be ${guesses.join(" or ")}` : text;
};

const linesByEmployee = new Map();
for (const line of invoice.lines) {
  if (!linesByEmployee.has(line.employeeId)) linesByEmployee.set(line.employeeId, []);
  linesByEmployee.get(line.employeeId).push({ ...line, pence: toPence(line.netAmount) });
}

const checkedLines = [];
for (const [employeeId, lines] of linesByEmployee) {
  const hire = eligibleById.get(employeeId) ?? null;
  const none = hire ? null : whyNothingIsDue(employeeId);
  const person = hire ?? none.hire;
  const due = hire ? feeFor(hire).due : 0;
  const billed = lines.reduce((sum, l) => sum + l.pence, 0);
  const totalIsRight = hire !== null && same(billed, due);
  // With several lines for one person, one of them is the real fee and the others are extra.
  const mainLine = lines.find((l) => same(l.pence, due)) ?? lines.find((l) => l.pence > 0) ?? lines[0];

  for (const line of lines) {
    let shouldBe = 0;
    let reason = null;
    if (totalIsRight) {
      shouldBe = lines.length === 1 ? due : line.pence;
    } else if (!hire) {
      reason = none.reason;
    } else if (line === mainLine) {
      shouldBe = due;
      if (!same(line.pence, due)) reason = whyAmountIsWrong(hire, line.pence);
    } else {
      reason = `Second line for the same person, the fee is already in line ${mainLine.position}`;
    }
    checkedLines.push({
      position: line.position,
      employeeId,
      name: person ? person.fullName : null,
      description: line.description,
      annualSalary: person ? person.annualSalary : null,
      startedOn: person ? person.startedOn : null,
      leftOn: person ? person.leftOn : null,
      billedNet: toPounds(line.pence),
      shouldBeNet: toPounds(shouldBe),
      overchargedNet: toPounds(line.pence - shouldBe),
      correct: reason === null,
      reason,
    });
  }
}
checkedLines.sort((a, b) => a.position - b.position);

const totals = (netPence) => {
  const vat = Math.round(netPence / 5);
  return { net: toPounds(netPence), vat: toPounds(vat), gross: toPounds(netPence + vat) };
};

const notBilled = eligible.filter((h) => !linesByEmployee.has(h.employeeId));
const owedBilledPeople = eligible
  .filter((h) => linesByEmployee.has(h.employeeId))
  .reduce((sum, h) => sum + feeFor(h).due, 0);
const owedNotBilled = notBilled.reduce((sum, h) => sum + feeFor(h).due, 0);

const owedForInvoice = totals(owedBilledPeople);
const owedForEveryone = totals(owedBilledPeople + owedNotBilled);
const grossPence = toPence(invoice.grossTotal);

// Does the invoice add up by itself?
const lineSum = invoice.lines.reduce((sum, l) => sum + toPence(l.netAmount), 0);
const arithmeticProblems = [];
if (lineSum !== toPence(invoice.netTotal)) {
  arithmeticProblems.push(`The lines add up to ${gbp(lineSum)}, but the net total says ${gbp(toPence(invoice.netTotal))}`);
}
if (!same(toPence(invoice.vatAmount), toPence(invoice.netTotal) / 5)) {
  arithmeticProblems.push(`VAT is ${gbp(toPence(invoice.vatAmount))}, but 20% of the net total is ${gbp(Math.round(toPence(invoice.netTotal) / 5))}`);
}
if (toPence(invoice.netTotal) + toPence(invoice.vatAmount) !== grossPence) {
  arithmeticProblems.push(`Net total plus VAT is not the gross total of ${gbp(grossPence)}`);
}
if (grossPence !== 8844360) {
  arithmeticProblems.push(`The gross total in the system is ${gbp(grossPence)}, not £88,443.60 as the user said`);
}

return {
  invoice: {
    number: invoice.number,
    agency: agency ? agency.name : invoice.agencyId,
    agencyIsHarlanReid: agency !== null && /harlan\s+reid/i.test(agency.name),
    status: invoice.status,
    issuedOn: invoice.issuedOn,
    dueOn: invoice.dueOn,
    netTotal: invoice.netTotal,
    vatAmount: invoice.vatAmount,
    grossTotal: invoice.grossTotal,
  },
  // For the people on the invoice only.
  reallyOwedForPeopleOnInvoice: owedForInvoice,
  invoiceTooHighByGross: toPounds(grossPence - toPence(owedForInvoice.gross)),
  invoiceTooHighByNet: toPounds(toPence(invoice.netTotal) - owedBilledPeople),
  // Including people they found who are missing from the invoice.
  reallyOwedIncludingPeopleNotBilled: owedForEveryone,
  invoiceTooHighByGrossIncludingPeopleNotBilled: toPounds(grossPence - toPence(owedForEveryone.gross)),
  peopleNotBilled: notBilled.map((h) => ({
    employeeId: h.employeeId,
    name: h.fullName,
    startedOn: h.startedOn,
    leftOn: h.leftOn,
    annualSalary: h.annualSalary,
    feeNet: toPounds(feeFor(h).due),
  })),
  arithmeticProblems,
  wrongLines: checkedLines.filter((l) => !l.correct),
  correctLines: checkedLines.filter((l) => l.correct),
  // Their fee would halve if they left before this day.
  stillInFirstThreeMonths: eligible
    .filter((h) => h.leftOn === null && feeFor(h).threeMonthsOn > TODAY)
    .map((h) => ({ name: h.fullName, startedOn: h.startedOn, threeMonthsOn: feeFor(h).threeMonthsOn })),
  // Last day is exactly three months after the first day. Counted as full fee.
  leftExactlyAfterThreeMonths: eligible
    .filter((h) => h.leftOn !== null && h.leftOn === feeFor(h).threeMonthsOn)
    .map((h) => ({ name: h.fullName, startedOn: h.startedOn, leftOn: h.leftOn })),
};
