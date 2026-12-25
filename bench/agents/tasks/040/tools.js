(now) => {
    const rows = [
        ["Anne & Peter Hartnell", 2, 0, "yes", null, null, "not_needed", "Quinta da Penha", null],
        ["Claire & Tom Reed", 2, 0, "yes", "TP1687", "2026-05-04", "not_needed", "Quinta da Penha", null],
        ["Mark Ellery", 1, 0, "yes", "TP1687", "2026-05-05", "not_needed", "Quinta da Penha", null],
        ["Susan & Graham Ellery", 2, 0, "yes", "LS1283", "2026-05-07", "pickup", "Quinta da Penha", "Graham: no shellfish"],
        ["Fiona Ellery with Jack and Poppy", 3, 2, "yes", "LS 1283", "2026-05-07", "pickup", "Hotel Vila Baleira", null],
        ["David Hartnell and family", 4, 2, "yes", "U2 8509", "2026-05-07", "pickup", "Hotel Vila Baleira", "one vegetarian"],
        ["Rosemary Voss", 1, 0, "yes", "TP 1687", "2026-05-07", "pickup", "Quinta da Penha", null],
        ["Helmut & Inge Voss", 2, 0, "yes", "DE1462", "2026-05-07", "pickup", "Quinta da Penha", null],
        ["Katrin Voss", 1, 0, "yes", "de1462", "2026-05-07", "pickup", "Hotel Vila Baleira", "vegan"],
        ["Paul & Denise Okafor", 2, 0, "yes", "LS1283", "2026-05-07", "hire_car", "Hotel Vila Baleira", null],
        ["Bernard Hartnell", 1, 0, "no", null, null, null, null, null],
        ["Karin, Per and Alma Lindqvist", 3, 1, "yes", "TP1685", "2026-05-07", "pickup", "Quinta da Penha", "Alma: nut allergy"],
        ["Joan Pettifer", 1, 0, "yes", null, null, "pickup", "Quinta da Penha", null],
        ["Michael & Ruth Adeyemi", 2, 0, "yes", "tp1685", "2026-05-08", "pickup", "Quinta da Penha", null],
        ["Hannah Adeyemi", 1, 0, "yes", "TP 1685", "2026-05-08", "pickup", "Hotel Vila Baleira", null],
        ["The Brownings", 5, 3, "yes", "U28517", "2026-05-08", "pickup", "Hotel Vila Baleira", null],
        ["Colin Marsh", 1, 0, "yes", "LS1285", "2026-05-08", "taxi", "Hotel Vila Baleira", null],
        ["Geoff & Linda Marsh", 2, 0, "yes", "LS 1285", "2026-05-08", "pickup", "Quinta da Penha", null],
        ["Nadia Haddad", 1, 0, "pending", "TP1691", "2026-05-08", "pickup", null, null],
        ["Oliver Hartnell & Beth Crane", 2, 0, "yes", "TP1691", "2026-05-08", "pickup", "Hotel Vila Baleira", "Beth: gluten free"],
        ["Margaret Doyle", 1, 0, "yes", null, "2026-05-08", "pickup", "Quinta da Penha", null],
        ["Ian Fraser & Lou Bennett", 2, 0, "yes", "U28509", "2026-05-07", null, "Hotel Vila Baleira", null],
        ["Tess Browning", 1, 0, "no", null, null, null, null, null],
    ];
    const parties = rows.map((r, i) => ({
        id: "party_" + (i + 1),
        name: r[0],
        people: r[1],
        children: r[2],
        reply: r[3],
        flight: r[4],
        arrivalDate: r[5],
        transfer: r[6],
        hotel: r[7],
        dietaryNotes: r[8],
    }));

    const flight = (flightNumber, date, airline, origin, scheduled, estimated, status) => ({
        flightNumber,
        date,
        airline,
        origin,
        destination: "FNC",
        scheduledArrival: date + "T" + scheduled,
        estimatedArrival: estimated === null ? null : date + "T" + estimated,
        status,
        terminal: null,
    });
    const flights = [
        flight("TP1687", "2026-05-04", "TAP Air Portugal", "LIS", "13:30", "13:22", "landed"),
        flight("TP1687", "2026-05-05", "TAP Air Portugal", "LIS", "13:30", "13:41", "landed"),
        flight("TP1685", "2026-05-07", "TAP Air Portugal", "LIS", "09:55", "09:48", "departed"),
        flight("LS1283", "2026-05-07", "Jet2", "MAN", "12:40", "14:15", "delayed"),
        flight("TP1687", "2026-05-07", "TAP Air Portugal", "LIS", "13:30", null, "scheduled"),
        flight("U28509", "2026-05-07", "easyJet", "LGW", "15:05", "14:55", "scheduled"),
        flight("DE1462", "2026-05-07", "Condor", "FRA", "17:20", null, "scheduled"),
        flight("TP1691", "2026-05-07", "TAP Air Portugal", "LIS", "18:45", null, "scheduled"),
        flight("TP1685", "2026-05-08", "TAP Air Portugal", "LIS", "09:55", null, "scheduled"),
        flight("U28517", "2026-05-08", "easyJet", "BRS", "11:35", null, "cancelled"),
        flight("LS1285", "2026-05-08", "Jet2", "LBA", "12:20", null, "scheduled"),
        flight("TP1687", "2026-05-08", "TAP Air Portugal", "LIS", "13:30", null, "scheduled"),
        flight("TP1691", "2026-05-08", "TAP Air Portugal", "LIS", "18:45", null, "scheduled"),
    ];

    const contacts = [
        { id: "ct_201", name: "Anne Hartnell", phone: "+44 7700 900112", email: "anne.hartnell@example.com" },
        { id: "ct_202", name: "David Hartnell", phone: "+44 7700 900127", email: "david.hartnell@example.com" },
        { id: "ct_203", name: "Fiona Ellery", phone: "+44 7700 900133", email: null },
        { id: "ct_204", name: "Joan Pettifer", phone: "+44 1632 960418", email: null },
        { id: "ct_205", name: "Mark Ellery", phone: "+44 7700 900146", email: "mark.ellery@example.com" },
        { id: "ct_206", name: "Oliver Hartnell", phone: "+44 7700 900158", email: "olly.h@example.com" },
        { id: "ct_207", name: "Quinta da Penha (reception)", phone: "+351 291 555 040", email: "reception@quintadapenha.example" },
        { id: "ct_208", name: "Susan Ellery", phone: "+44 7700 900161", email: "sue.ellery@example.com" },
    ];
    let sent = 0;

    return {
        getGuestList() {
            return { event: "Golden Wedding Anne & Peter", parties };
        },
        getFlightStatus({ flightNumber, date }) {
            const found = flights.filter(f => f.flightNumber === flightNumber && f.date === date)[0];
            if (!found) throw new Error("No flight " + flightNumber + " on " + date);
            return found;
        },
        searchContacts({ query }) {
            const q = query.trim().toLowerCase();
            return { contacts: contacts.filter(c => c.name.toLowerCase().indexOf(q) !== -1) };
        },
        sendTextMessage({ contactId, text }) {
            if (!contacts.some(c => c.id === contactId)) throw new Error("Unknown contact " + contactId);
            if (!text) throw new Error("The message is empty");
            sent++;
            return { messageId: "msg_" + (7300 + sent), status: "sent" };
        },
    };
}
