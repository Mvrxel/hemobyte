const FIRST_DAY = "2026-08-01";
const LAST_DAY = "2026-10-31";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const messageOf = (error) => String((error && error.message) || error);

// Repeats a call while the door control system is overloaded. All other errors are final.
async function whenNotBusy(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 8 || !/service busy/i.test(messageOf(error))) throw error;
      await sleep(Math.min(500 * 2 ** (attempt - 1), 5000));
    }
  }
}

// The day in the UK. British Summer Time ended on 25 October 2026 at 01:00 UTC, and only uses
// after 1 August 2026 matter here.
const SUMMER_TIME_END = Date.UTC(2026, 9, 25, 1);
function ukTime(utc) {
  const time = new Date(utc).getTime();
  const local = new Date(time < SUMMER_TIME_END ? time + 3600000 : time);
  return local.toISOString().slice(0, 16).replace("T", " ");
}

// The last day decides, not the status, in case HR has not yet set somebody to "left".
const leavers = new Map();
let page = 1;
while (page) {
  const result = await tools.listEmployees({ page });
  for (const employee of result.employees) {
    const lastDay = employee.lastDay && employee.lastDay.slice(0, 10);
    if (lastDay && lastDay >= FIRST_DAY && lastDay <= LAST_DAY) {
      leavers.set(employee.id, { ...employee, lastDay });
    }
  }
  page = result.nextPage;
}

const blocked = [];
const notBlocked = [];
const usedAfterLastDay = [];
const badgesNotRead = [];

for (const employee of leavers.values()) {
  const owner = {
    employee: employee.fullName,
    employeeId: employee.id,
    department: employee.department,
    site: employee.site,
    lastDay: employee.lastDay,
    ...(employee.status === "left" ? {} : { note: `HR status is still "${employee.status}"` }),
  };

  let badges;
  try {
    badges = (await whenNotBusy(() => tools.listBadges({ employeeId: employee.id }))).badges;
  } catch (error) {
    badgesNotRead.push({ ...owner, error: messageOf(error) });
    continue;
  }

  for (const badge of badges) {
    const entry = { badgeId: badge.id, kind: badge.kind, ...owner };
    let outcome = `was already ${badge.status}`;

    if (badge.status === "active") {
      try {
        await whenNotBusy(() =>
          tools.blockBadge({ badgeId: badge.id, reason: `Owner left, last day ${employee.lastDay}` })
        );
        blocked.push(entry);
        outcome = "blocked now";
      } catch (error) {
        notBlocked.push({ ...entry, error: messageOf(error) });
        outcome = "still active, could not be blocked";
      }
    }

    if (badge.lastUsedAt) {
      const lastUsed = ukTime(badge.lastUsedAt);
      if (lastUsed.slice(0, 10) > employee.lastDay) {
        usedAfterLastDay.push({ ...entry, lastUsedUkTime: lastUsed, badgeStatus: outcome });
      }
    }
  }
}

usedAfterLastDay.sort((a, b) => (a.lastUsedUkTime < b.lastUsedUkTime ? 1 : -1));

return {
  leaversChecked: leavers.size,
  blockedCount: blocked.length,
  blocked,
  notBlocked,
  usedAfterLastDay,
  badgesNotRead,
};
