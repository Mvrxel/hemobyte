const jobNumber = "R-48213";
const NOW = Date.parse("2026-02-10T23:30:00Z");

const [{ calendars }, job] = await Promise.all([tools.listCalendars({}), tools.getRepairJob({ jobNumber })]);

if (job.bookedVisit || job.status !== "waiting_for_booking") {
  return {
    booked: false,
    reason: "The job is not waiting for a booking",
    status: job.status,
    existingVisit: job.bookedVisit,
    appliance: job.appliance,
  };
}

const mine = calendars.filter((c) => c.isMine);
const pauls = calendars.filter(
  (c) => !c.isMine && !c.shared && c.ownerName.trim().split(/\s+/)[0].toLowerCase() === "paul"
);
if (!mine.length || !pauls.length || new Set(pauls.map((c) => c.ownerName)).size > 1) {
  return {
    booked: false,
    reason: "Could not tell which calendars are yours and Paul's",
    calendars: calendars.map((c) => ({ name: c.name, owner: c.ownerName, isMine: c.isMine, shared: c.shared })),
    offeredVisits: job.offeredVisits,
  };
}

const visits = job.offeredVisits
  .filter((v) => Date.parse(v.windowStart) > NOW)
  .sort((a, b) => Date.parse(a.windowStart) - Date.parse(b.windowStart) || Date.parse(a.windowEnd) - Date.parse(b.windowEnd));
if (!visits.length) {
  return { booked: false, reason: "There are no offered visits in the future", offeredVisits: job.offeredVisits };
}

const from = visits.map((v) => v.windowStart.slice(0, 10)).sort()[0];
const to = visits.map((v) => v.windowEnd.slice(0, 10)).sort().pop();
const eventsOf = async (list) =>
  (await Promise.all(list.map((c) => tools.listEvents({ calendarId: c.id, from, to })))).flatMap((r) => r.events);
const [myEvents, paulsEvents] = await Promise.all([eventsOf(mine), eventsOf(pauls)]);

const conflicts = (events, v) =>
  events
    .filter(
      (e) =>
        !e.allDay &&
        Date.parse(e.start) < Date.parse(v.windowEnd) &&
        Date.parse(e.end) > Date.parse(v.windowStart)
    )
    .map((e) => ({ title: e.title, start: e.start, end: e.end }));

const checked = visits.map((v) => {
  const myConflicts = conflicts(myEvents, v);
  const paulsConflicts = conflicts(paulsEvents, v);
  const atHome = [];
  if (!myConflicts.length) atHome.push("you");
  if (!paulsConflicts.length) atHome.push("Paul");
  return { visit: v, atHome, myConflicts, paulsConflicts };
});

const choice = checked.find((c) => c.atHome.length);
if (!choice) {
  return { booked: false, reason: "Neither of you is at home for the whole of any offered visit", checked };
}

let updated;
let bookingError = null;
try {
  updated = await tools.bookRepairVisit({ jobNumber, visitId: choice.visit.visitId });
} catch (e) {
  // The booking may have gone through all the same, so look at the job again.
  bookingError = String(e?.message ?? e);
  updated = await tools.getRepairJob({ jobNumber });
}
if (!updated.bookedVisit) {
  return { booked: false, reason: "The booking failed", bookingError, wantedVisit: choice.visit, checked };
}

const day = choice.visit.windowStart.slice(0, 10);
const allDayThatDay = (events) =>
  events.filter((e) => e.allDay && e.start <= day && e.end >= day).map((e) => e.title);

return {
  booked: true,
  appliance: updated.appliance,
  visit: updated.bookedVisit,
  atHomeTheWholeTime: choice.atHome,
  callOutFeeCad: updated.callOutFee,
  earlierVisitsThatDidNotWork: checked.slice(0, checked.indexOf(choice)),
  ignoredAllDayEntriesThatDay: { yours: allDayThatDay(myEvents), pauls: allDayThatDay(paulsEvents) },
};
