(now) => {
    const airports = {
        CDG: "Paris", ORY: "Paris", LYS: "Lyon", MRS: "Marseille", BOD: "Bordeaux", TLS: "Toulouse", NCE: "Nice", MPL: "Montpellier",
        NTE: "Nantes", AJA: "Ajaccio", BRU: "Brussels", AMS: "Amsterdam", FRA: "Frankfurt", GVA: "Geneva", LHR: "London", MAD: "Madrid",
        BER: "Berlin", DUB: "Dublin",
    };
    // from, to, airline, kg CO2e of one seat, base fare
    const routes = [
        ["ORY", "TLS", "Air France", 84.2, 129],
        ["CDG", "BRU", "Brussels Airlines", 58.6, 164],
        ["ORY", "NCE", "easyJet", 98.7, 96],
        ["CDG", "LYS", "Air France", 67.4, 142],
        ["CDG", "BER", "Air France", 127.5, 178],
        ["ORY", "MRS", "Air France", 91.3, 134],
        ["CDG", "AMS", "KLM", 69.8, 171],
        ["CDG", "MAD", "Iberia", 148.1, 159],
        ["CDG", "GVA", "Air France", 68.9, 187],
        ["ORY", "AJA", "Air Corsica", 122.6, 148],
        ["CDG", "FRA", "Lufthansa", 75.3, 196],
        ["ORY", "MPL", "Transavia", 86.5, 88],
        ["CDG", "LHR", "British Airways", 63.2, 174],
        ["LYS", "NTE", "Volotea", 82.9, 104],
        ["CDG", "DUB", "Aer Lingus", 110.4, 137],
        ["CDG", "BOD", "Air France", 78.6, 139],
    ];
    const directorates = [
        "Coastal Risks", "Water Quality", "Coastal Risks", "Air & Climate", "General Secretariat", "Water Quality", "Coastal Risks",
        "Industrial Safety", "Air & Climate", "Coastal Risks", "General Secretariat", "Industrial Safety", "Water Quality",
    ];
    const two = n => (n < 10 ? "0" : "") + n;

    const flights = [];
    const add = (n, routeIndex, back, month, day, directorate, traveller, status) => {
        const [a, b, airline, co2Kg, fare] = routes[routeIndex];
        const [from, to] = back ? [b, a] : [a, b];
        flights.push({
            id: "FL-" + (260100 + n * 2 + (back ? 1 : 0)),
            ticketNumber: "057-24" + (18330000 + n * 317),
            travellerId: "AG-" + (1200 + traveller),
            directorate,
            origin: { airport: from, city: airports[from] },
            destination: { airport: to, city: airports[to] },
            departureDate: "2026-" + two(month) + "-" + two(day),
            airline,
            cabin: n % 31 === 7 ? "business" : "economy",
            fare: fare + (n * 37) % 83,
            co2Kg,
            status,
        });
    };
    for (let n = 0; n < 96; n++) {
        const routeIndex = (n * 7 + (n % 3) * 2) % routes.length;
        const month = 1 + Math.floor(n / 14);
        const day = 2 + (n * 5) % 23;
        const directorate = directorates[(n * 4 + (n % 5)) % directorates.length];
        const status = n % 17 === 5 ? "cancelled" : "flown";
        add(n, routeIndex, false, month, day, directorate, (n * 19) % 97, status);
        // One traveller in six comes home by train or stays on.
        if (n % 6 !== 4) add(n, routeIndex, true, month, day + 1 + n % 3, directorate, (n * 19) % 97, status);
    }
    flights.sort((a, b) => a.departureDate < b.departureDate ? -1 : a.departureDate > b.departureDate ? 1 : a.id < b.id ? -1 : 1);

    // minutes, changes, kg CO2e of one seat
    const rail = {
        "Lyon|Paris": [116, 0, 1.4],
        "Marseille|Paris": [184, 0, 2.2],
        "Bordeaux|Paris": [128, 0, 1.6],
        "Paris|Toulouse": [262, 0, 2.3],
        "Nice|Paris": [342, 0, 2.8],
        "Montpellier|Paris": [197, 0, 2.1],
        "Lyon|Nantes": [276, 0, 2.6],
        "Brussels|Paris": [82, 0, 2.9],
        "Amsterdam|Paris": [200, 0, 5.1],
        "Frankfurt|Paris": [231, 0, 6.8],
        "Geneva|Paris": [191, 0, 1.9],
        "London|Paris": [137, 0, 4.2],
        "Madrid|Paris": [598, 1, 9.7],
        "Berlin|Paris": [484, 0, 14.6],
    };
    const cities = Object.keys(airports).map(code => airports[code]);

    return {
        listFlights({ from, to, cursor }) {
            const start = cursor ? Number(cursor.slice(2)) : 0;
            if (!(start >= 0)) throw new Error("Invalid cursor");
            const found = flights.filter(f => f.departureDate >= from && f.departureDate <= to);
            return { flights: found.slice(start, start + 60), nextCursor: start + 60 < found.length ? "c_" + (start + 60) : null };
        },
        findRailConnection({ fromCity, toCity }) {
            for (const city of [fromCity, toCity]) {
                if (!cities.includes(city)) throw new Error("Unknown city: " + city);
            }
            const entry = rail[[fromCity, toCity].sort().join("|")];
            if (!entry) return { connection: null };
            const [fastestMinutes, changes, co2Kg] = entry;
            return { connection: { fromCity, toCity, fastestMinutes, changes, co2Kg } };
        },
    };
}
