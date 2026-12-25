const PLAYERS = 6;
const MAX_MINUTES = 45;

const { games } = await tools.listMyGames({});

const suitable = games.filter(
  (g) =>
    g.kind === "base_game" &&
    g.lentTo === null &&
    g.minPlayers <= PLAYERS &&
    g.maxPlayers >= PLAYERS &&
    g.maxMinutes <= MAX_MINUTES
);
const rated = suitable
  .filter((g) => g.myRating !== null)
  .sort((a, b) => b.myRating - a.myRating);

const describe = (g) => ({
  title: g.title,
  myRating: g.myRating,
  players: `${g.minPlayers}-${g.maxPlayers}`,
  minutes: g.minMinutes === g.maxMinutes ? `${g.maxMinutes}` : `${g.minMinutes}-${g.maxMinutes}`,
  complexity: g.complexity,
  minAge: g.minAge,
  timesPlayed: g.timesPlayed,
  lastPlayedOn: g.lastPlayedOn,
});

const topFive = rated.slice(0, 5);
const lastRating = topFive.length === 5 ? topFive[4].myRating : null;

return {
  topFive: topFive.map(describe),
  suitableRatedGames: rated.length,
  // Games that missed the list only because of the order among equal ratings
  sameRatingAsFifth: rated.slice(5).filter((g) => g.myRating === lastRating).map((g) => g.title),
  suitableButNotRated: suitable.filter((g) => g.myRating === null).map((g) => g.title),
};
