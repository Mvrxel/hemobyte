interface GameServer {
  id: string;
  name: string;
  game: string;
  /** How many people can play at the same time. */
  slots: number;
  status: "online" | "offline";
  monthlyCostEur: number;
}

interface PlaySession {
  id: string;
  serverId: string;
  /** Stays the same when a player changes their name. */
  playerId: string;
  playerName: string;
  /** ISO date and time in UTC. */
  joinedAt: string;
  /** ISO date and time in UTC, null while the player is still online. */
  leftAt: string | null;
}

declare const tools: {
  /** Lists the game servers that the club rents. */
  listGameServers(input: {}): Promise<{ servers: GameServer[] }>;

  /**
   * Lists play sessions that began on the days `from` to `to` (ISO dates in UTC, both days included), oldest first, 50 per page.
   * One session is one player on one server from joining to leaving. The first page is 1, `nextPage` is null on the last one.
   */
  listSessions(input: { from: string; to: string; serverId?: string; page?: number }): Promise<{ sessions: PlaySession[]; nextPage: number | null }>;
};
