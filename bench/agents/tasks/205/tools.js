(now) => {
    // name, organisation, room (s, d or -), arrival and departure in May 2026, number of the room mate, status, role, dietary
    const rows = [
        [1, "Marta Ferrer", "Agency, Events Unit", "s", 17, 23, null, "confirmed", "staff", null],
        [2, "Jens Aagaard", "Agency, Events Unit", "s", 17, 23, null, "confirmed", "staff", null],
        [3, "Klaus Reindl", "Federal Environment Agency, Vienna", "s", 19, 22, null, "confirmed", "participant", null],
        [4, "Ioana Dragomir", "Ministry of Waters, Bucharest", "d", 19, 22, 5, "confirmed", "participant", "vegetarian"],
        [5, "Raluca Stan", "Ministry of Waters, Bucharest", "d", 19, 22, 4, "confirmed", "participant", null],
        [6, "Pilar Ortega", "Júcar River Authority", "-", 0, 0, null, "confirmed", "speaker", null],
        [7, "Tuomas Rinne", "Finnish Environment Institute", "s", 18, 22, null, "confirmed", "speaker", null],
        [8, "Agnieszka Wrona", "Polish Waters", "s", 19, 21, null, "confirmed", "participant", "gluten-free"],
        [9, "Matteo Sartori", "Po Basin Authority", "s", 19, 22, null, "cancelled", "participant", null],
        [10, "Elena Bianchi", "Po Basin Authority", "s", 19, 22, null, "confirmed", "participant", null],
        [11, "Dirk Vermeulen", "Rijkswaterstaat", "s", 19, 22, null, "confirmed", "participant", null],
        [12, "Femke de Wit", "Rijkswaterstaat", "s", 19, 22, null, "confirmed", "participant", "vegan"],
        [13, "Séverine Colas", "Loire-Bretagne Water Agency", "s", 20, 22, null, "confirmed", "participant", null],
        [14, "Nikos Stavrou", "Special Secretariat for Water, Athens", "d", 18, 23, null, "confirmed", "speaker", null],
        [15, "Andreas Petrou", "Water Development Department, Nicosia", "s", 18, 23, null, "confirmed", "participant", null],
        [16, "Zsófia Halmos", "General Directorate of Water, Budapest", "d", 19, 22, 17, "confirmed", "participant", null],
        [17, "Réka Bodnár", "General Directorate of Water, Budapest", "d", 19, 21, 16, "confirmed", "participant", "vegetarian"],
        [18, "Tiago Nogueira", "Portuguese Environment Agency", "s", 19, 21, null, "confirmed", "participant", null],
        [19, "Beatriz Lemos", "Portuguese Environment Agency", "s", 19, 22, null, "confirmed", "participant", null],
        [20, "Carles Puig", "Polytechnic University of Valencia", "-", 0, 0, null, "confirmed", "speaker", null],
        [21, "Martina Kovář", "T. G. Masaryk Water Research Institute", "s", 19, 22, null, "confirmed", "participant", null],
        [22, "Lukas Brandl", "Bavarian Environment Agency", "s", 19, 22, null, "confirmed", "participant", null],
        [23, "Signe Holt", "Danish EPA", "s", 19, 21, null, "cancelled", "participant", null],
        [24, "Aoife Brennan", "EPA Ireland", "s", 18, 22, null, "confirmed", "speaker", null],
        [25, "Cormac Daly", "EPA Ireland", "s", 19, 22, null, "confirmed", "participant", "no shellfish"],
        [26, "Kristīne Ozola", "Latvian Environment Centre", "d", 19, 22, 27, "confirmed", "participant", null],
        [27, "Līga Bērziņa", "Latvian Environment Centre", "d", 19, 22, 26, "confirmed", "participant", null],
        [28, "Rasa Petrauskienė", "Environmental Protection Agency, Vilnius", "s", 19, 22, null, "confirmed", "participant", null],
        [29, "Maja Zupan", "Slovenian Environment Agency", "s", 20, 22, null, "confirmed", "participant", null],
        [30, "Ivan Marić", "Croatian Waters", "s", 19, 22, null, "confirmed", "participant", null],
        [31, "Vesela Todorova", "Danube Basin Directorate, Pleven", "s", 19, 22, null, "confirmed", "participant", null],
        [32, "Laurent Hennico", "Water Management Agency, Luxembourg", "s", 20, 21, null, "confirmed", "participant", null],
        [33, "Josep Vidal", "Catalan Water Agency", "-", 0, 0, null, "confirmed", "participant", null],
        [34, "Hanna Sjöberg", "Swedish Agency for Marine and Water", "d", 19, 23, null, "confirmed", "speaker", "vegetarian"],
        [35, "Per Ekdahl", "Swedish Agency for Marine and Water", "s", 19, 22, null, "confirmed", "participant", null],
        [36, "Clara Azzopardi", "Energy and Water Agency, Malta", "s", 18, 22, null, "confirmed", "participant", null],
        [37, "Tomáš Hudec", "Slovak Water Management Enterprise", "s", 19, 21, null, "confirmed", "participant", null],
        [38, "Marie Lefort", "Artois-Picardie Water Agency", "s", 19, 22, null, "confirmed", "participant", null],
        [39, "Gianluca Serra", "Sardinia Regional Agency", "d", 19, 22, 40, "confirmed", "participant", null],
        [40, "Davide Melis", "Sardinia Regional Agency", "d", 19, 22, 39, "confirmed", "participant", null],
        [41, "Anneli Tamm", "Estonian Environment Agency", "s", 19, 22, null, "waitlisted", "participant", null],
        [42, "Oskar Lindgren", "Åland Government", "s", 19, 22, null, "waitlisted", "participant", null],
        [43, "Wouter Claes", "Flanders Environment Agency", "s", 20, 22, null, "confirmed", "participant", null],
        [44, "Inge Maes", "Flanders Environment Agency", "s", 20, 22, null, "confirmed", "participant", null],
        [45, "Rui Falcão", "Azores Regional Directorate", "s", 18, 23, null, "waitlisted", "participant", null],
        [46, "Nuria Blasco", "Agency, Events Unit", "s", 18, 23, null, "confirmed", "staff", "lactose-free"],
    ];
    const two = n => (n < 10 ? "0" : "") + n;
    const regId = n => "R-" + (4400 + n);
    const registrations = rows.map(([n, fullName, organisation, room, arrival, departure, mate, status, role, dietary]) => ({
        id: regId(n),
        fullName,
        organisation,
        role,
        status,
        dietary,
        accommodation: room === "-" ? null : {
            roomType: room === "s" ? "single" : "double",
            checkIn: "2026-05-" + arrival,
            checkOut: "2026-05-" + departure,
            sharesWith: mate === null ? null : regId(mate),
        },
        registeredAt: "2026-" + two(2 + Math.floor(n / 18)) + "-" + two(2 + (n % 18)) + "T" + two(8 + n % 9) + ":" + two((n * 13) % 60) + ":00Z",
    }));
    const block = {
        eventId: "EV-2026-044",
        hotel: "Hotel Alameda, Valencia",
        releaseDate: "2026-04-28",
        rates: { single: 118, double: 139 },
        nights: [
            { date: "2026-05-17", singleRooms: 4, doubleRooms: 0 },
            { date: "2026-05-18", singleRooms: 7, doubleRooms: 2 },
            { date: "2026-05-19", singleRooms: 24, doubleRooms: 6 },
            { date: "2026-05-20", singleRooms: 26, doubleRooms: 6 },
            { date: "2026-05-21", singleRooms: 24, doubleRooms: 6 },
            { date: "2026-05-22", singleRooms: 4, doubleRooms: 2 },
        ],
    };
    const check = eventId => {
        if (eventId !== block.eventId) throw new Error("Unknown event " + eventId);
    };

    return {
        listRegistrations({ eventId, status, page = 1 }) {
            check(eventId);
            const found = registrations.filter(r => !status || r.status === status);
            return { registrations: found.slice((page - 1) * 20, page * 20), total: found.length, nextPage: page * 20 < found.length ? page + 1 : null };
        },
        getRoomBlock({ eventId }) {
            check(eventId);
            return block;
        },
    };
}
