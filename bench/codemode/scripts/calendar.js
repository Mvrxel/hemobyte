async ({ attendees, durationMinutes, days }) => {
  // Find the first slot that works for everyone, book it and invite the attendees
  const toMinutes = (iso) => {
    const date = new Date(iso);
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  };
  const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

  for (const day of days) {
    const calendars = await Promise.all(attendees.map((email) => getEvents({ email, day })));
    const busy = calendars
      .flatMap((calendar) => calendar.events)
      .filter((event) => event.status !== "cancelled" && !event.allDay)
      .map((event) => ({ start: toMinutes(event.start), end: toMinutes(event.end) }))
      .sort((a, b) => a.start - b.start);

    let candidate = 9 * 60;
    for (const { start, end } of busy) {
      if (start - candidate >= durationMinutes) break;
      candidate = Math.max(candidate, end);
    }

    if (candidate + durationMinutes <= 17 * 60) {
      const event = await createEvent({
        title: "Project review",
        start: `${day}T${toTime(candidate)}:00Z`,
        end: `${day}T${toTime(candidate + durationMinutes)}:00Z`,
        attendees: attendees.map((email) => ({ email, optional: false })),
      });
      return { booked: true, id: event.id, when: `${day} ${toTime(candidate)}`, conflictsChecked: busy.length };
    }
  }
  return { booked: false, reason: "No common slot found" };
}
