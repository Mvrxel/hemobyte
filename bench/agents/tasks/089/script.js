const OLD_DEADLINE = "2026-03-13";
const NEW_DEADLINE = "2026-03-27";

const { policies } = await tools.listPolicies({ status: "published" });
const giftPolicies = policies.filter((policy) => /gift/i.test(policy.title) && /hospitality/i.test(policy.title));
const matching = giftPolicies.filter((policy) => policy.confirmBy === OLD_DEADLINE);
if (matching.length !== 1) {
  return {
    problem: `Nothing was sent: expected exactly one published gifts and hospitality policy to be confirmed by ${OLD_DEADLINE}, found ${matching.length}`,
    candidates: (giftPolicies.length > 0 ? giftPolicies : policies).map(({ id, title, version, publishedOn, confirmBy }) => ({
      id,
      title,
      version,
      publishedOn,
      confirmBy,
    })),
  };
}
const policy = matching[0];

const confirmations = new Map();
for (let page = 1; page !== null; ) {
  const result = await tools.listConfirmations({ policyId: policy.id, page });
  for (const confirmation of result.confirmations) confirmations.set(confirmation.employeeId, confirmation);
  page = result.nextPage;
}

const employees = new Map();
for (let page = 1; page !== null; ) {
  const result = await tools.listEmployees({ page });
  for (const employee of result.employees) employees.set(employee.id, employee);
  page = result.nextPage;
}

const pending = [...confirmations.values()].filter((confirmation) => confirmation.status === "pending");
const onLeave = [];
const notReached = [];
const toRemind = [];
for (const confirmation of pending) {
  const employee = employees.get(confirmation.employeeId);
  if (!employee) {
    notReached.push({ name: null, employeeId: confirmation.employeeId, office: null, reason: "not in the staff directory" });
  } else if (employee.status === "on_leave") {
    onLeave.push({ name: employee.name, office: employee.office, leaveUntil: employee.leaveUntil });
  } else if (!employee.email) {
    notReached.push({ name: employee.name, office: employee.office, reason: "no mailbox" });
  } else {
    toRemind.push({ employee, previousDueDate: confirmation.dueDate });
  }
}

const pause = (ms) =>
  typeof setTimeout === "function" ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

const MAX_ATTEMPTS = 8;
async function remind(employee) {
  for (let attempt = 1; ; attempt++) {
    try {
      await tools.sendReminder({ policyId: policy.id, employeeId: employee.id, dueDate: NEW_DEADLINE });
      return null;
    } catch (error) {
      const message = String(error?.message ?? error);
      // Only this error guarantees that nothing was sent, so only this one is safe to repeat.
      if (!/mail service busy/i.test(message) || attempt === MAX_ATTEMPTS) return message;
      await pause(250 * attempt);
    }
  }
}

const sentPerOffice = { Birmingham: 0, Bristol: 0, Cardiff: 0, Glasgow: 0, Leeds: 0 };
const hadOtherDueDate = [];
let sentTotal = 0;
let next = 0;
async function worker() {
  while (next < toRemind.length) {
    const { employee, previousDueDate } = toRemind[next++];
    const failure = await remind(employee);
    if (failure === null) {
      sentTotal++;
      sentPerOffice[employee.office] = (sentPerOffice[employee.office] ?? 0) + 1;
      if (previousDueDate !== OLD_DEADLINE) {
        hadOtherDueDate.push({ name: employee.name, office: employee.office, previousDueDate });
      }
    } else {
      notReached.push({ name: employee.name, office: employee.office, reason: failure });
    }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));

return {
  policy: { title: policy.title, version: policy.version, confirmBy: policy.confirmBy },
  newDeadline: NEW_DEADLINE,
  notYetConfirmed: pending.length,
  sentTotal,
  sentPerOffice,
  notReached,
  skippedOnLeave: onLeave,
  remindedButHadAnotherDueDateBefore: hadOtherDueDate,
};
