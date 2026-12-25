const DECLINE_NOTE = "Not enough days left, please come and see me.";

async function listPendingRequests() {
  const all = [];
  let page = 1;
  while (page) {
    const { requests, nextPage } = await tools.listLeaveRequests({ status: "pending", page });
    all.push(...requests);
    page = nextPage;
  }
  return all;
}

// Read everything before deciding, because each decision changes the list of pending requests.
const [{ employees }, pending] = await Promise.all([
  tools.listEmployees({ department: "Support" }),
  listPendingRequests(),
]);

const approved = [];
const declined = [];
const failed = [];

await Promise.all(
  employees.map(async (employee) => {
    // First come, first served if someone has several requests waiting.
    const requests = pending
      .filter((r) => r.employeeId === employee.id && r.type === "vacation")
      .sort((a, b) => a.createdOn.localeCompare(b.createdOn) || a.from.localeCompare(b.from));

    for (const request of requests) {
      const info = { name: employee.name, from: request.from, to: request.to, days: request.workingDays };
      try {
        // Fetched again for every request, so that days approved a moment ago are counted.
        const balance = await tools.getLeaveBalance({ employeeId: employee.id });
        const daysLeft = balance.entitled + balance.carriedOver - balance.taken - balance.booked;
        if (request.workingDays <= daysLeft) {
          await tools.approveLeaveRequest({ requestId: request.id });
          approved.push({ ...info, daysLeftAfter: daysLeft - request.workingDays });
        } else {
          await tools.declineLeaveRequest({ requestId: request.id, note: DECLINE_NOTE });
          declined.push({ ...info, daysLeft, shortBy: request.workingDays - daysLeft });
        }
      } catch (error) {
        failed.push({ ...info, requestId: request.id, error: error.message });
      }
    }
  })
);

const nameById = new Map(employees.map((e) => [e.id, e.name]));
const otherLeaveStillPending = pending
  .filter((r) => nameById.has(r.employeeId) && r.type !== "vacation")
  .map((r) => ({ name: nameById.get(r.employeeId), type: r.type, from: r.from, to: r.to }));

return { declined, approved, failed, otherLeaveStillPending };
