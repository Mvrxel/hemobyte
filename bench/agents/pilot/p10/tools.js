(now) => {
    const trips = [
        { id: "TR-2603", name: "Almond Blossom Walks", destination: "Mallorca", departureDate: "2026-02-14", returnDate: "2026-02-21", guideName: "Marta Ferrer", maxPassengers: 14 },
        { id: "TR-2605", name: "Levada Walks", destination: "Madeira", departureDate: "2026-04-11", returnDate: "2026-04-18", guideName: "Rui Nóbrega", maxPassengers: 16 },
        { id: "TR-2607", name: "Levada Walks", destination: "Madeira", departureDate: "2026-05-09", returnDate: "2026-05-16", guideName: "Rui Nóbrega", maxPassengers: 16 },
        { id: "TR-2608", name: "Whales and Volcanoes", destination: "Azores", departureDate: "2026-05-09", returnDate: "2026-05-17", guideName: "Inês Furtado", maxPassengers: 12 },
        { id: "TR-2610", name: "Levada Walks", destination: "Madeira", departureDate: "2026-05-23", returnDate: "2026-05-30", guideName: "Rui Nóbrega", maxPassengers: 16 },
        { id: "TR-2613", name: "Fjord Hiking", destination: "Norway", departureDate: "2026-06-20", returnDate: "2026-06-28", guideName: null, maxPassengers: 10 },
    ];

    const person = (ticketName, dateOfBirth, phone, dietaryNeeds) => ({ ticketName: ticketName, dateOfBirth: dateOfBirth, phone: phone, dietaryNeeds: dietaryNeeds });

    const bookings = [
        ["BK-7114", "TR-2607", "confirmed", "2025-11-18", "double", 2790, [
            person("HARRINGTON/PAUL MR", "1961-03-22", "+44 7700 900118", null),
            person("HARRINGTON/SUSAN MRS", "1963-08-09", "07700 900119", "vegetarian"),
        ]],
        ["BK-7121", "TR-2608", "confirmed", "2025-11-24", "twin", 3980, [
            person("GALLAGHER/NIAMH MS", "1978-01-30", "07700 900804", null),
            person("GALLAGHER/ORLA MS", "1981-06-12", "07700 900805", "no dairy"),
        ]],
        ["BK-7139", "TR-2607", "confirmed", "2025-12-05", "single", 1640, [
            person("O'BRIEN/SIOBHAN MS", "1974-10-02", "+353 20 912 0345", "coeliac, no gluten"),
        ]],
        ["BK-7152", "TR-2607", "cancelled", "2025-12-29", "double", 2790, [
            person("FLETCHER/GRAHAM MR", "1955-05-17", "07700 900390", "no pork"),
            person("FLETCHER/ANNE MRS", "1957-02-11", "07700 900391", null),
        ]],
        ["BK-7160", "TR-2607", "confirmed", "2026-01-04", "twin", 2510, [
            person("SMITH-JONES/EMMA JANE MRS", "1980-07-25", "07700 900 267", null),
            person("SMITH-JONES/OLIVER MSTR", "2013-09-14", null, "nut allergy"),
        ]],
        ["BK-7163", "TR-2610", "confirmed", "2026-01-07", "double", 2850, [
            person("REID/ALASTAIR MR", "1969-12-01", "07700 900422", null),
            person("REID/MOIRA MRS", "1970-04-19", "07700 900423", "vegetarian"),
        ]],
        ["BK-7178", "TR-2607", "confirmed", "2026-01-19", "single", 1640, [
            person("ADEYEMI/TUNDE DR", "1971-11-08", "+44 (0)7700 900321", null),
        ]],
        ["BK-7185", "TR-2607", "confirmed", "2026-01-26", "single", 1640, [
            person("WHITTAKER/JOAN MISS", "1952-06-30", "0044 7700 900482", "no shellfish"),
        ]],
        ["BK-7190", "TR-2607", "confirmed", "2026-02-02", "double", 2790, [
            person("BANERJEE/ANIL MR", "1966-01-15", "07700900533", "vegan"),
            person("BANERJEE/MEERA MRS", "1968-09-27", "07700900534", "vegan"),
        ]],
        ["BK-7204", "TR-2607", "confirmed", "2026-02-16", "single", 1640, [
            person("CLARKE/DAVID MR", "1959-04-03", "07700 900671", null),
        ]],
        ["BK-7211", "TR-2607", "cancelled", "2026-02-23", "single", 1640, [
            person("KOWALSKI/EWA MS", "1984-12-20", "07700 900588", null),
        ]],
        ["BK-7219", "TR-2607", "confirmed", "2026-03-06", "single", 1640, [
            person("PEMBERTON/ROSE", "1948-08-18", "07700-900745", null),
        ]],
        ["BK-7226", "TR-2607", "confirmed", "2026-03-15", "single", 1690, [
            person("LINDQVIST/ERIK MR", "1977-02-06", "+46 70 174 06 05", null),
        ]],
        ["BK-7230", "TR-2610", "confirmed", "2026-03-21", "single", 1690, [
            person("HUGHES/GWEN MRS", "1960-10-10", "07700 900916", null),
        ]],
    ].map(b => ({
        id: b[0],
        tripId: b[1],
        status: b[2],
        bookedOn: b[3],
        roomType: b[4],
        totalPrice: b[5],
        passengers: b[6],
    }));

    return {
        searchTrips({ destination, departsFrom, departsTo }) {
            return trips.filter(t =>
                (!destination || t.destination.toLowerCase().indexOf(destination.toLowerCase()) !== -1) &&
                (!departsFrom || t.departureDate >= departsFrom) &&
                (!departsTo || t.departureDate <= departsTo));
        },
        listBookings({ tripId }) {
            if (trips.filter(t => t.id === tripId).length === 0) throw new Error("No trip with id " + tripId);
            return bookings.filter(b => b.tripId === tripId);
        },
    };
}
