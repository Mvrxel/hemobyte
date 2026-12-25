(now) => {
    // Title, kind, year, players from-to, minutes from-to, age, complexity, my rating, lent to, times played, last played
    const rows = [
        ["7 Wonders", "base_game", 2010, 3, 7, 30, 30, 10, 2.3, 8.5, null, 31, "2026-02-20"],
        ["7 Wonders: Leaders", "expansion", 2011, 3, 7, 30, 40, 10, 2.6, 7.5, null, 6, "2025-10-03"],
        ["Azul", "base_game", 2017, 2, 4, 30, 45, 8, 1.8, 8, null, 44, "2026-04-05"],
        ["Bohnanza", "base_game", 1997, 2, 7, 45, 45, 13, 1.7, 7.5, "Femke", 19, "2025-12-28"],
        ["Brass: Birmingham", "base_game", 2018, 2, 4, 60, 120, 14, 3.9, 9, null, 12, "2026-03-14"],
        ["Camel Up", "base_game", 2014, 2, 8, 20, 30, 8, 1.5, 7, null, 9, "2025-07-19"],
        ["Carcassonne", "base_game", 2000, 2, 5, 30, 45, 7, 1.9, 7.5, null, 38, "2025-11-30"],
        ["Cascadia", "base_game", 2021, 1, 4, 30, 45, 10, 1.8, 8, null, 22, "2026-04-11"],
        ["Catan", "base_game", 1995, 3, 4, 60, 120, 10, 2.3, 6, null, 27, "2024-12-27"],
        ["Citadels", "base_game", 2000, 2, 8, 30, 60, 10, 2.1, 7, null, 14, "2025-03-08"],
        ["Codenames", "base_game", 2015, 2, 8, 15, 15, 14, 1.3, 8, "Ruben", 52, "2026-01-02"],
        ["Concordia", "base_game", 2013, 2, 5, 100, 100, 12, 3, 8.5, null, 8, "2025-09-13"],
        ["Decrypto", "base_game", 2018, 3, 8, 15, 45, 12, 1.8, 9, null, 24, "2026-03-27"],
        ["Dixit", "base_game", 2008, 3, 8, 30, 30, 8, 1.2, 6.5, null, 17, "2025-12-26"],
        ["Dominion", "base_game", 2008, 2, 4, 30, 30, 13, 2.4, 7.5, null, 41, "2025-08-22"],
        ["Heat: Pedal to the Metal", "base_game", 2022, 1, 6, 30, 60, 10, 2.2, 9.5, null, 11, "2026-03-06"],
        ["Just One", "base_game", 2018, 3, 7, 20, 60, 8, 1, 8, null, 26, "2026-02-20"],
        ["King of Tokyo", "base_game", 2011, 2, 6, 30, 30, 8, 1.5, 5.5, null, 13, "2025-05-16"],
        ["Mysterium", "base_game", 2015, 2, 7, 42, 42, 10, 1.9, null, null, 0, null],
        ["Pandemic", "base_game", 2008, 2, 4, 45, 45, 8, 2.4, 7, "Aunt Loes", 20, "2025-04-21"],
        ["Pandemic: On the Brink", "expansion", 2009, 2, 5, 45, 45, 8, 2.6, 7, null, 5, "2025-04-21"],
        ["Power Grid", "base_game", 2004, 2, 6, 120, 120, 12, 3.3, 8, null, 7, "2025-01-18"],
        ["Quacks of Quedlinburg", "base_game", 2018, 2, 4, 45, 45, 10, 1.9, 8, null, 16, "2026-01-31"],
        ["Ra", "base_game", 1999, 2, 5, 45, 60, 12, 2.3, 7.5, null, 6, "2025-06-14"],
        ["Skull", "base_game", 2011, 3, 6, 15, 45, 10, 1.1, 7.5, null, 21, "2025-12-28"],
        ["Sushi Go Party!", "base_game", 2016, 2, 8, 20, 20, 8, 1.3, 7, "Femke", 18, "2025-12-06"],
        ["Terraforming Mars", "base_game", 2016, 1, 5, 120, 120, 12, 3.3, 8.5, null, 15, "2026-02-07"],
        ["The Resistance: Avalon", "base_game", 2012, 5, 10, 30, 30, 13, 1.7, 6, null, 10, "2025-02-15"],
        ["Ticket to Ride: Europe", "base_game", 2005, 2, 5, 30, 60, 8, 1.9, 7.5, null, 29, "2025-12-25"],
        ["Tzolk'in: The Mayan Calendar", "base_game", 2012, 2, 4, 90, 90, 13, 3.7, 7, null, 4, "2024-11-09"],
        ["Welcome To...", "base_game", 2018, 1, 100, 25, 25, 10, 1.8, 7.8, null, 13, "2025-10-24"],
        ["Wingspan", "base_game", 2019, 1, 5, 40, 70, 10, 2.5, 8.5, null, 33, "2026-04-04"],
    ];
    const games = rows.map((r, i) => ({
        id: "game_" + (311 + i * 4), title: r[0], kind: r[1], yearPublished: r[2], minPlayers: r[3], maxPlayers: r[4], minMinutes: r[5], maxMinutes: r[6],
        minAge: r[7], complexity: r[8], myRating: r[9], lentTo: r[10], timesPlayed: r[11], lastPlayedOn: r[12],
    }));

    return {
        listMyGames() {
            return { games: games };
        },
    };
}
