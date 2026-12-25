const lastNight = "2026-02-10";
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const all = await tools.listMinutes({});
const matches = all.filter((m) => m.meetingDate.slice(0, 10) === lastNight);
if (matches.length === 0) {
  return {
    problem: `There are no minutes of a meeting on ${lastNight}.`,
    latestMinutes: all.slice(0, 5).map(({ title, meetingDate, status }) => ({ title, meetingDate, status })),
  };
}

const minutes = await Promise.all(matches.map((m) => tools.getMinutes({ id: m.id })));

const todos = [];
for (const doc of minutes) {
  const year = doc.meetingDate.slice(0, 4);
  for (const line of doc.text.split(/\r?\n/)) {
    const open = line.match(/^\s*(?:[-*•]\s*)?\[\s*\]\s*(.+)$/);
    if (!open) continue;

    let rest = open[1].trim();
    let by = null;
    const date = rest.match(/\s*\(\s*(?:by\s+)?(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s*\)\s*\.?$/i);
    if (date) {
      const month = months.indexOf(date[2].toLowerCase());
      if (month !== -1) {
        by = `${year}-${String(month + 1).padStart(2, "0")}-${date[1].padStart(2, "0")}`;
        rest = rest.slice(0, date.index).trim();
      }
    }

    const colon = rest.indexOf(":");
    todos.push({
      who: colon === -1 ? null : rest.slice(0, colon).trim(),
      what: rest.slice(colon + 1).trim(),
      by,
      ...(minutes.length > 1 ? { minutes: doc.title } : {}),
    });
  }
}

// ISO dates sort as text; to-dos without a date go to the end.
todos.sort((a, b) => {
  if (a.by === b.by) return 0;
  if (a.by === null) return 1;
  if (b.by === null) return -1;
  return a.by < b.by ? -1 : 1;
});

return {
  minutes: minutes.map(({ title, meetingDate, writtenBy, status }) => ({ title, meetingDate, writtenBy, status })),
  openTodoCount: todos.length,
  openTodos: todos,
};
