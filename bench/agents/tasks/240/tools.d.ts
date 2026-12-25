interface Game {
  id: string;
  title: string;
  /** "expansion" is an add-on that cannot be played without its base game. */
  kind: "base_game" | "expansion";
  yearPublished: number;
  minPlayers: number;
  maxPlayers: number;
  /** Shortest and longest playing time in minutes, as printed on the box. */
  minMinutes: number;
  maxMinutes: number;
  minAge: number;
  /** How complicated the game is, from 1 (very easy) to 5 (very hard). */
  complexity: number;
  /** The user's own rating from 1 to 10. Null if not rated yet. */
  myRating: number | null;
  /** Name of the person who has borrowed the game. Null if it is at home. */
  lentTo: string | null;
  timesPlayed: number;
  lastPlayedOn: string | null;
}

declare const tools: {
  /** Lists all games in the user's collection, in order of title. */
  listMyGames(input: {}): Promise<{ games: Game[] }>;
};
