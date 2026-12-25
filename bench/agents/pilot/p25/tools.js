(now) => {
    const tours = [
        { id: "GT-2598", name: "Lapland: northern lights", departureDate: "2026-02-12", returnDate: "2026-02-17", airline: "Finnair", flightNumber: "AY1412", tourGuide: "Aino Laine", maxParticipants: 16, status: "confirmed" },
        { id: "GT-2607", name: "Cinque Terre on foot", departureDate: "2026-04-09", returnDate: "2026-04-16", airline: null, flightNumber: null, tourGuide: "Paolo Ferri", maxParticipants: 18, status: "confirmed" },
        { id: "GT-2611", name: "Andalusia: Granada, Córdoba and Seville", departureDate: "2026-04-09", returnDate: "2026-04-18", airline: "Iberia", flightNumber: "IB8755", tourGuide: "Carmen Ortega", maxParticipants: 28, status: "confirmed" },
        { id: "GT-2612", name: "Andalusia: Granada, Córdoba and Seville", departureDate: "2026-04-23", returnDate: "2026-05-02", airline: "Iberia", flightNumber: "IB8755", tourGuide: null, maxParticipants: 28, status: "planned" },
        { id: "GT-2620", name: "Normandy and Brittany", departureDate: "2026-05-08", returnDate: "2026-05-16", airline: null, flightNumber: null, tourGuide: "Luc Garnier", maxParticipants: 32, status: "confirmed" },
    ];
    // tour, booking, title, first names, surname, birth date, room, diet, status
    const rows = [
        ["GT-2598", "B-70112", "Mr", "Stefan", "Krüger", "1968-05-02", "double", null, "confirmed"],
        ["GT-2598", "B-70112", "Mrs", "Petra", "Krüger", "1970-11-19", "double", null, "confirmed"],
        ["GT-2598", "B-70131", "Ms", "Nadine", "Falk", "1984-08-27", "single", "vegetarian", "confirmed"],
        ["GT-2607", "B-70840", "Mrs", "Monika", "Seidel", "1959-03-30", "double", null, "confirmed"],
        ["GT-2607", "B-70840", "Mr", "Rainer", "Seidel", "1957-12-08", "double", null, "confirmed"],
        ["GT-2607", "B-70866", "Ms", "Judith", "Bäcker", "1979-06-14", "single", null, "confirmed"],
        ["GT-2607", "B-70871", "Mr", "Oliver", "Thoma", "1974-01-23", "single", null, "cancelled"],
        ["GT-2611", "B-71003", "Mr", "Jürgen", "Müller", "1956-04-11", "double", null, "confirmed"],
        ["GT-2611", "B-71003", "Mrs", "Anna Maria", "Müller", "1958-09-25", "double", "lactose-free", "confirmed"],
        ["GT-2611", "B-71008", "Mrs", "Renate", "Böhm", "1951-02-17", "single", null, "confirmed"],
        ["GT-2611", "B-71015", "Mr", "Hans-Peter", "Brandt", "1953-07-06", "double", null, "confirmed"],
        ["GT-2611", "B-71015", "Mrs", "Gisela", "Brandt", "1955-10-21", "double", null, "confirmed"],
        ["GT-2611", "B-71019", "Ms", "Zoë", "van den Berg", "1988-12-03", "single", "vegan", "confirmed"],
        ["GT-2611", "B-71022", "Mr", "François", "Lefèvre", "1961-06-29", "double", null, "confirmed"],
        ["GT-2611", "B-71022", "Mrs", "Hélène", "Lefèvre", "1963-01-14", "double", null, "confirmed"],
        ["GT-2611", "B-71030", "Mr", "Michał", "Zieliński", "1977-03-08", "single", null, "confirmed"],
        ["GT-2611", "B-71034", "Mrs", "Ursula", "Groß", "1949-08-12", "double", null, "confirmed"],
        ["GT-2611", "B-71034", "Mr", "Karl-Heinz", "Groß", "1947-05-31", "double", "diabetic", "confirmed"],
        ["GT-2611", "B-71041", "Mr", "Dieter", "Kühn", "1954-11-02", "double", null, "cancelled"],
        ["GT-2611", "B-71041", "Mrs", "Marianne", "Kühn", "1956-04-28", "double", null, "cancelled"],
        ["GT-2611", "B-71046", "Ms", "Siobhán", "O'Connor", "1982-10-09", "single", null, "confirmed"],
        ["GT-2611", "B-71052", "Mrs", "Ingrid", "Schäfer-Lutz", "1960-02-05", "double", null, "confirmed"],
        ["GT-2611", "B-71052", "Mr", "Wolfgang", "Lutz", "1959-07-18", "double", null, "confirmed"],
        ["GT-2611", "B-71060", "Mrs", "Elke", "Österreicher", "1965-12-24", "single", "vegetarian", "confirmed"],
        ["GT-2611", "B-71067", "Mr", "Paul", "Weiß", "1981-09-01", "family", null, "confirmed"],
        ["GT-2611", "B-71067", "Ms", "Lena", "Weiß", "1983-05-16", "family", null, "confirmed"],
        ["GT-2611", "B-71067", "Mstr", "Emil", "Weiß", "2017-06-20", "family", "nut allergy", "confirmed"],
        ["GT-2611", "B-71073", "Mrs", "Begoña", "Ruiz Hoffmann", "1972-08-07", "double", null, "confirmed"],
        ["GT-2611", "B-71073", "Mr", "Bernd", "Hoffmann", "1969-03-12", "double", null, "confirmed"],
        ["GT-2611", "B-71080", "Ms", "Katharina", "von Arnim", "1975-11-27", "single", null, "confirmed"],
        ["GT-2611", "B-71084", "Mr", "Günther", "Jäger", "1952-01-19", "single", null, "confirmed"],
        ["GT-2611", "B-71084", "Mrs", "Helga", "Jäger", "1954-06-04", "double", null, "cancelled"],
        ["GT-2611", "B-71091", "Mrs", "Dörte", "Petersen", "1967-10-13", "single", null, "confirmed"],
        ["GT-2612", "B-71120", "Mr", "Matthias", "Köhler", "1964-02-22", "double", null, "confirmed"],
        ["GT-2612", "B-71120", "Mrs", "Sabine", "Köhler", "1966-07-09", "double", null, "confirmed"],
        ["GT-2612", "B-71128", "Ms", "Franziska", "Adler", "1990-04-15", "single", "vegetarian", "confirmed"],
        ["GT-2612", "B-71133", "Mr", "Andrés", "Vidal", "1971-09-30", "single", null, "confirmed"],
        ["GT-2620", "B-71205", "Mrs", "Christa", "Neumann", "1950-12-11", "single", null, "confirmed"],
        ["GT-2620", "B-71211", "Mr", "Volker", "Huth", "1962-03-26", "double", null, "confirmed"],
        ["GT-2620", "B-71211", "Mrs", "Beate", "Huth", "1964-08-03", "double", null, "confirmed"],
    ];
    const participants = rows.map(([tourId, bookingNumber, title, firstNames, lastName, birthDate, roomType, dietaryNotes, status], i) => ({
        tourId,
        person: { id: "P-" + (40210 + i * 3), bookingNumber, title, firstNames, lastName, birthDate, roomType, dietaryNotes, status },
    }));
    return {
        listGroupTours({ departureFrom, departureTo }) {
            const found = tours.filter(t => (!departureFrom || t.departureDate >= departureFrom) && (!departureTo || t.departureDate <= departureTo));
            return { tours: found.map(t => ({ ...t })) };
        },
        listParticipants({ tourId }) {
            if (!tours.some(t => t.id === tourId)) throw new Error("Group tour not found: " + tourId);
            return { tourId, participants: participants.filter(p => p.tourId === tourId).map(p => ({ ...p.person })) };
        },
    };
}
