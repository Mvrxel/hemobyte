async function listFinishedProjects() {
  const filter = { status: "finished", finishedFrom: "2025-01-01", finishedTo: "2025-12-31" };
  const projects = [];
  let result = await tools.listProjects(filter);
  projects.push(...result.projects);
  while (result.nextPage !== null) {
    result = await tools.listProjects({ ...filter, page: result.nextPage });
    projects.push(...result.projects);
  }
  return projects;
}

const [{ departments }, projects] = await Promise.all([tools.listDepartments({}), listFinishedProjects()]);

const stats = new Map(departments.map((d) => [d.id, { department: d.name, finished: 0, late: 0, lateDays: 0 }]));
for (const p of projects) {
  let s = stats.get(p.departmentId);
  if (!s) {
    s = { department: `Unknown department (${p.departmentId})`, finished: 0, late: 0, lateDays: 0 };
    stats.set(p.departmentId, s);
  }
  s.finished += 1;
  const daysOver = Math.round((Date.parse(p.finishedOn) - Date.parse(p.plannedEnd)) / 86400000);
  if (daysOver > 0) {
    s.late += 1;
    s.lateDays += daysOver;
  }
}

// Sort by the exact share; departments that finished nothing go last.
const share = (s) => (s.finished > 0 ? s.late / s.finished : -1);

return [...stats.values()]
  .sort((a, b) => share(b) - share(a) || b.late - a.late || a.department.localeCompare(b.department))
  .map((s) => ({
    department: s.department,
    finishedIn2025: s.finished,
    finishedLate: s.late,
    latePercent: s.finished > 0 ? Math.round((s.late / s.finished) * 100) : null,
    averageDaysLate: s.late > 0 ? Math.round(s.lateDays / s.late) : null,
  }));
