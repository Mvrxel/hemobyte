const from = "2026-07-01";
const to = "2026-09-30";
const target = 4.2;
const minScores = 5;

const loadResponses = async () => {
  const responses = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listSurveyResponses({ from, to, page });
    responses.push(...result.responses);
    page = result.nextPage;
  }
  return responses;
};

const [{ teams }, { agents }, responses] = await Promise.all([
  tools.listTeams({}),
  tools.listAgents({}),
  loadResponses(),
]);

const tallyByAgent = new Map(agents.map((a) => [a.id, { sum: 0, count: 0 }]));
let scoresWithoutAgent = 0;
let scoresOfUnknownAgents = 0;
for (const { agentId, score } of responses) {
  if (score === null) continue;
  if (agentId === null) {
    scoresWithoutAgent++;
    continue;
  }
  const tally = tallyByAgent.get(agentId);
  if (!tally) {
    scoresOfUnknownAgents++;
    continue;
  }
  tally.sum += score;
  tally.count++;
}

// Rounded from whole numbers, so that a half always goes up.
const twoDecimals = ({ sum, count }) => (Math.round((sum * 100) / count) / 100).toFixed(2);

const teamResults = teams
  .map((team) => {
    const members = agents
      .filter((a) => a.teamId === team.id)
      .map((a) => ({ name: a.name, ...tallyByAgent.get(a.id) }));
    const sum = members.reduce((total, m) => total + m.sum, 0);
    const count = members.reduce((total, m) => total + m.count, 0);
    return { name: team.name, members, sum, count, average: count > 0 ? sum / count : null };
  })
  .sort((a, b) => (b.average ?? -1) - (a.average ?? -1));

return {
  period: { from, to },
  teams: teamResults.map((t) => ({
    team: t.name,
    average: t.average === null ? null : twoDecimals(t),
    scores: t.count,
    // Compared before rounding: 4.196 is below the target although it shows as 4.20.
    belowTarget: t.average !== null && t.average < target,
  })),
  coaching: teamResults
    .filter((t) => t.average !== null && t.average < target)
    .map((t) => ({
      team: t.name,
      agents: t.members
        .filter((m) => m.count >= minScores)
        .sort((a, b) => a.sum / a.count - b.sum / b.count)
        .map((m) => ({ agent: m.name, average: twoDecimals(m), scores: m.count })),
      agentsLeftOut: t.members.filter((m) => m.count < minScores).length,
    })),
  notCounted: { scoresWithoutAgent, scoresOfUnknownAgents },
};
