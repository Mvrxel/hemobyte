async function loadNovemberRuns() {
  const runs = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listPipelineRuns({
      startedFrom: "2026-11-01T00:00:00Z",
      startedBefore: "2026-12-01T00:00:00Z",
      page,
    });
    for (const run of result.runs) runs.set(run.id, run);
    page = result.nextPage;
  }
  return [...runs.values()];
}

const [{ teams }, { projects }, allRuns] = await Promise.all([
  tools.listTeams({}),
  tools.listProjects({}),
  loadNovemberRuns(),
]);

const teamOfProject = new Map(projects.map((project) => [project.id, project.teamId]));
const statsByTeam = new Map(teams.map((team) => [team.id, { team: team.name, runs: 0, failed: 0, seconds: 0 }]));
const withoutTeam = { team: "No team found", runs: 0, failed: 0, seconds: 0 };
const total = { team: "Total", runs: 0, failed: 0, seconds: 0 };

let cancelledRuns = 0;
for (const run of allRuns) {
  if (run.status === "cancelled") {
    cancelledRuns++;
    continue;
  }
  const stats = statsByTeam.get(teamOfProject.get(run.projectId)) ?? withoutTeam;
  for (const target of [stats, total]) {
    target.runs++;
    target.seconds += run.durationSeconds;
    if (run.status === "failed") target.failed++;
  }
}

const show = (stats) => ({
  team: stats.team,
  runs: stats.runs,
  buildHours: (Math.round(stats.seconds / 360) / 10).toFixed(1),
  failedPercent: stats.runs === 0 ? null : Math.round((stats.failed * 100) / stats.runs),
});

const rows = [...statsByTeam.values()];
if (withoutTeam.runs > 0) rows.push(withoutTeam);

return {
  period: "1 to 30 November 2026 (UTC)",
  table: rows
    .filter((stats) => stats.runs > 0)
    .sort((a, b) => b.seconds - a.seconds)
    .map(show),
  total: show(total),
  teamsWithoutRuns: rows.filter((stats) => stats.runs === 0).map((stats) => stats.team),
  cancelledRunsLeftOut: cancelledRuns,
};
