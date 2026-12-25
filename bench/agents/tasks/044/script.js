const TODAY = "2026-12-03";
const UNTIL = "2027-02-28";

function minusDays(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - days)).toISOString().slice(0, 10);
}

// Same day of the earlier month, or its last day if that month is shorter.
function minusMonths(date, months) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

function lastNoticeDay({ termEndsOn, noticePeriod: { count, unit } }) {
  if (unit === "months") return minusMonths(termEndsOn, count);
  return minusDays(termEndsOn, unit === "weeks" ? count * 7 : count);
}

const { contracts } = await tools.listContracts({ status: "active" });
const renewing = contracts.filter((contract) => contract.renewsAutomatically && contract.termEndsOn !== null);

const due = renewing
  .filter((contract) => contract.noticePeriod !== null)
  .map((contract) => ({ contract, lastDay: lastNoticeDay(contract) }))
  .filter(({ lastDay }) => lastDay >= TODAY && lastDay <= UNTIL)
  .sort((a, b) => a.lastDay.localeCompare(b.lastDay) || a.contract.provider.localeCompare(b.contract.provider));

const result = [];
for (const { contract, lastDay } of due) {
  const reminderDate = minusDays(lastDay, 7);
  let reminder;
  if (reminderDate < TODAY) {
    reminder = { created: false, date: reminderDate, reason: "One week before is already past; notice is due within days." };
  } else {
    const notes = [
      `Last day to give notice: ${lastDay}`,
      `Otherwise the contract renews after ${contract.termEndsOn}` +
        (contract.renewalMonths === null ? "." : ` for ${contract.renewalMonths} months.`),
      `Cost: ${contract.monthlyCost.toFixed(2)} euros a month`,
    ];
    if (contract.customerNumber) notes.push(`Customer number: ${contract.customerNumber}`);
    try {
      const event = await tools.createCalendarEvent({
        title: `Give notice by ${lastDay}: ${contract.provider} (${contract.subject})`,
        date: reminderDate,
        notes: notes.join("\n"),
      });
      reminder = { created: true, date: event.date };
    } catch (error) {
      reminder = { created: false, date: reminderDate, reason: error.message };
    }
  }
  result.push({
    provider: contract.provider,
    subject: contract.subject,
    lastDayForNotice: lastDay,
    termEndsOn: contract.termEndsOn,
    renewalMonths: contract.renewalMonths,
    monthlyCostEuros: contract.monthlyCost,
    reminder,
  });
}

return {
  contracts: result,
  // These renew too, but no notice period is stored, so the last day can't be worked out.
  noticePeriodMissing: renewing
    .filter((contract) => contract.noticePeriod === null)
    .map(({ provider, subject, termEndsOn }) => ({ provider, subject, termEndsOn })),
};
