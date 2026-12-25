const MONTH_START = Date.parse("2026-11-01T00:00:00Z");
const MONTH_END = Date.parse("2026-12-01T00:00:00Z");
const HOUR = 3600000;

const { servers } = await tools.listGameServers({});

// The list goes by the start of a session, so begin a month earlier to catch those that ran on into November.
const sessions = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listSessions({ from: "2026-10-01", to: "2026-11-30", page });
  for (const session of result.sessions) sessions.set(session.id, session);
  page = result.nextPage;
}

const usage = new Map(servers.map((server) => [server.id, { ms: 0, players: new Set(), sessions: 0 }]));
const serverNames = new Map(servers.map((server) => [server.id, server.name]));
const unusuallyLong = [];
const onOtherServers = new Set();

for (const session of sessions.values()) {
  const joined = Date.parse(session.joinedAt);
  const left = session.leftAt === null ? Infinity : Date.parse(session.leftAt);
  // Only the part of the session that lies in November counts.
  const start = Math.max(joined, MONTH_START);
  const end = Math.min(left, MONTH_END);
  const playedMs = Math.max(0, end - start);
  if (playedMs === 0 && (joined < MONTH_START || joined >= MONTH_END)) continue;

  const entry = usage.get(session.serverId);
  if (!entry) {
    onOtherServers.add(session.serverId);
    continue;
  }
  entry.ms += playedMs;
  entry.players.add(session.playerId);
  entry.sessions++;

  if (playedMs > 24 * HOUR) {
    unusuallyLong.push({
      server: serverNames.get(session.serverId),
      player: session.playerName,
      joinedAt: session.joinedAt,
      leftAt: session.leftAt,
      hoursInNovember: Math.round((playedMs / HOUR) * 10) / 10,
    });
  }
}

const table = servers
  .map((server) => ({ server, ...usage.get(server.id) }))
  .sort((a, b) => b.ms - a.ms || a.server.name.localeCompare(b.server.name))
  .map(({ server, ms, players, sessions: count }) => ({
    name: server.name,
    game: server.game,
    hoursPlayed: Math.round((ms / HOUR) * 10) / 10,
    differentPlayers: players.size,
    sessions: count,
    lessThan10Hours: ms < 10 * HOUR,
    monthlyCostEur: server.monthlyCostEur,
    status: server.status,
  }));

return {
  servers: table,
  monthlyCostOfServersUnder10Hours: Math.round(table.filter((s) => s.lessThan10Hours).reduce((sum, s) => sum + s.monthlyCostEur, 0) * 100) / 100,
  sessionsOver24Hours: unusuallyLong,
  serverIdsNoLongerRented: [...onOtherServers],
};
