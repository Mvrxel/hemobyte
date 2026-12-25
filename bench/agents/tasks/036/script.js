const normalize = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
const toHours = (minutes) => Math.round((minutes / 60) * 100) / 100;

const projects = await tools.listProjects({});

// The exact name wins; otherwise fall back to looser matches.
const attempts = [
  (p) => normalize(p.name) === "haus brenner",
  (p) => normalize(p.name).includes("haus brenner"),
  (p) => normalize(`${p.name} ${p.clientName}`).includes("brenner"),
];
let matches = [];
for (const attempt of attempts) {
  matches = projects.filter(attempt);
  if (matches.length > 0) break;
}
if (matches.length === 0) {
  return {
    problem: "No project called Haus Brenner was found.",
    projects: projects.map((p) => ({ number: p.number, name: p.name, clientName: p.clientName, status: p.status })),
  };
}

async function listAllEntries(projectId) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listTimeEntries({ projectId, page });
    all.push(...result.entries);
    page = result.nextPage;
  }
  return all;
}

// Exact deviation from plan in percent. Hours on a phase without planned hours are an endless overrun.
function deviation(plannedHours, minutes) {
  if (plannedHours > 0) return ((minutes / 60 - plannedHours) / plannedHours) * 100;
  return minutes > 0 ? Infinity : 0;
}

async function report(match) {
  const [project, entries] = await Promise.all([tools.getProject({ id: match.id }), listAllEntries(match.id)]);

  const minutesByPhase = new Map(project.phases.map((phase) => [phase.id, 0]));
  let withoutPhase = 0;
  let unknownPhase = 0;
  for (const entry of entries) {
    if (entry.phaseId === null) withoutPhase += entry.minutes;
    else if (minutesByPhase.has(entry.phaseId)) {
      minutesByPhase.set(entry.phaseId, minutesByPhase.get(entry.phaseId) + entry.minutes);
    } else unknownPhase += entry.minutes;
  }

  const phases = project.phases
    .map((phase) => {
      const minutes = minutesByPhase.get(phase.id);
      return { phase, minutes, percent: deviation(phase.plannedHours, minutes) };
    })
    .sort((a, b) => (a.percent === b.percent ? 0 : b.percent > a.percent ? 1 : -1))
    .map(({ phase, minutes, percent }) => ({
      phase: phase.name,
      plannedHours: phase.plannedHours,
      bookedHours: toHours(minutes),
      // Positive is over plan, negative is under plan. Null if no hours were planned.
      percentOverPlan: phase.plannedHours > 0 ? Math.round(percent) : null,
      startsOn: phase.startsOn,
      endsOn: phase.endsOn,
    }));

  const result = {
    project: { number: project.number, name: project.name, clientName: project.clientName, status: project.status },
    phases,
    hoursWithoutPhase: toHours(withoutPhase),
    totalPlannedHours: Math.round(project.phases.reduce((sum, phase) => sum + phase.plannedHours, 0) * 100) / 100,
    totalBookedHours: toHours(entries.reduce((sum, entry) => sum + entry.minutes, 0)),
    lastEntryOn: entries.length > 0 ? entries[entries.length - 1].date : null,
  };
  if (unknownPhase > 0) result.hoursOnPhasesNoLongerInProject = toHours(unknownPhase);
  return result;
}

return { reports: await Promise.all(matches.map(report)) };
