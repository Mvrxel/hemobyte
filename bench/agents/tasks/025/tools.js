(now) => {
    const flight = (airline, flightNumber, from, to, departsAt, arrivesAt, bookingReference, cabin = "economy") =>
        ({ type: "flight", airline, flightNumber, from, to, departsAt, arrivesAt, cabin, bookingReference });
    const rail = (operator, trainNumber, fromStation, toStation, departsAt, arrivesAt) =>
        ({ type: "rail", operator, trainNumber, fromStation, toStation, departsAt, arrivesAt });
    const hotel = (name, city, checkIn, checkOut, confirmationNumber) =>
        ({ type: "hotel", name, city, checkIn, checkOut, confirmationNumber });
    const trip = (id, travellerId, purpose, status, startDate, endDate, segments) =>
        ({ id, travellerId, purpose, status, startDate, endDate, segments });

    const trips = [
        trip("TR-88102", "tvl_0417", "Harbour project, site inspection Santos", "booked", "2026-02-09", "2026-02-18", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-09T06:55:00+01:00", "2026-02-09T09:45:00+00:00", "QK7RZP"),
            flight("TAP Air Portugal", "TP83", "LIS", "GRU", "2026-02-09T12:10:00+00:00", "2026-02-09T19:20:00-03:00", "QK7RZP", "premium"),
            hotel("Sheraton Santos", "Santos", "2026-02-09", "2026-02-17", "8841207"),
            flight("TAP Air Portugal", "TP82", "GRU", "LIS", "2026-02-17T17:05:00-03:00", "2026-02-18T05:50:00+00:00", "QK7RZP", "premium"),
            flight("TAP Air Portugal", "TP750", "LIS", "CPH", "2026-02-18T07:40:00+00:00", "2026-02-18T12:15:00+01:00", "QK7RZP"),
        ]),
        trip("TR-88140", "tvl_0233", "Client workshop", "booked", "2026-02-15", "2026-02-18", [
            flight("TAP Air Portugal", "TP755", "CPH", "LIS", "2026-02-15T18:05:00+01:00", "2026-02-15T20:55:00+00:00", "M4XW2D"),
            hotel("Hotel Mundial", "Lisbon", "2026-02-15", "2026-02-18", "HM-55190"),
            flight("TAP Air Portugal", "TP754", "LIS", "CPH", "2026-02-18T12:35:00+00:00", "2026-02-18T17:10:00+01:00", "M4XW2D"),
        ]),
        trip("TR-88151", "tvl_0560", "Tagus bridge monitoring", "booked", "2026-02-16", "2026-02-20", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-16T06:55:00+01:00", "2026-02-16T09:45:00+00:00", "T9BHCA"),
            hotel("Vila Galé Ópera", "Lisbon", "2026-02-16", "2026-02-20", "VG220418"),
            flight("TAP Air Portugal", "TP754", "LIS", "CPH", "2026-02-20T12:35:00+00:00", "2026-02-20T17:10:00+01:00", "T9BHCA"),
        ]),
        trip("TR-88163", "tvl_0098", "Funchal breakwater, handover", "booked", "2026-02-16", "2026-02-18", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-16T06:55:00+01:00", "2026-02-16T09:45:00+00:00", "R2LVKE"),
            flight("TAP Air Portugal", "TP1685", "LIS", "FNC", "2026-02-16T11:30:00+00:00", "2026-02-16T13:20:00+00:00", "R2LVKE"),
            hotel("Pestana Casino Park", "Funchal", "2026-02-16", "2026-02-18", null),
            flight("TAP Air Portugal", "TP1686", "FNC", "LIS", "2026-02-18T15:10:00+00:00", "2026-02-18T16:50:00+00:00", "R2LVKE"),
            flight("TAP Air Portugal", "TP756", "LIS", "CPH", "2026-02-18T18:20:00+00:00", "2026-02-18T22:55:00+01:00", "R2LVKE"),
        ]),
        trip("TR-88170", "tvl_0305", "Internal audit", "booked", "2026-02-17", "2026-02-19", [
            flight("SAS", "SK1463", "OSL", "CPH", "2026-02-17T08:20:00+01:00", "2026-02-17T09:30:00+01:00", "ZP38GN"),
            hotel("Scandic Sydhavnen", "Copenhagen", "2026-02-17", "2026-02-19", "SC-771203"),
            flight("SAS", "SK1474", "CPH", "OSL", "2026-02-19T17:15:00+01:00", "2026-02-19T18:25:00+01:00", "ZP38GN"),
        ]),
        trip("TR-88172", "tvl_0612", "Tender presentation", "booked", "2026-02-17", "2026-02-19", [
            flight("Lufthansa", "LH1792", "MUC", "LIS", "2026-02-17T19:30:00+01:00", "2026-02-17T21:45:00+00:00", "W6NYFD"),
            hotel("Hotel Mundial", "Lisbon", "2026-02-17", "2026-02-19", "HM-55247"),
            flight("Lufthansa", "LH1793", "LIS", "MUC", "2026-02-19T18:35:00+00:00", "2026-02-19T22:40:00+01:00", "W6NYFD"),
        ]),
        trip("TR-88185", "tvl_0144", "Kick-off metro extension", "booked", "2026-02-18", "2026-02-20", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-18T06:55:00+01:00", "2026-02-18T09:45:00+00:00", "H8DTQS"),
            hotel("Vila Galé Ópera", "Lisbon", "2026-02-18", "2026-02-20", "VG220533"),
            flight("TAP Air Portugal", "TP756", "LIS", "CPH", "2026-02-20T18:20:00+00:00", "2026-02-20T22:55:00+01:00", "H8DTQS"),
        ]),
        trip("TR-88186", "tvl_0271", "Kick-off metro extension", "cancelled", "2026-02-18", "2026-02-20", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-18T06:55:00+01:00", "2026-02-18T09:45:00+00:00", "H8DTQT"),
            flight("TAP Air Portugal", "TP756", "LIS", "CPH", "2026-02-20T18:20:00+00:00", "2026-02-20T22:55:00+01:00", "H8DTQT"),
        ]),
        trip("TR-88190", "tvl_0388", "Offshore wind conference", "booked", "2026-02-18", "2026-02-19", [
            flight("KLM", "KL1268", "CPH", "AMS", "2026-02-18T09:35:00+01:00", "2026-02-18T11:05:00+01:00", "PLJ5R3"),
            hotel("Novotel Amsterdam City", "Amsterdam", "2026-02-18", "2026-02-19", "NV90017"),
            flight("KLM", "KL1275", "AMS", "CPH", "2026-02-19T16:50:00+01:00", "2026-02-19T18:15:00+01:00", "PLJ5R3"),
        ]),
        trip("TR-88193", "tvl_0702", "Group finance meeting", "booked", "2026-02-18", "2026-02-20", [
            flight("Lufthansa", "LH1167", "LIS", "FRA", "2026-02-18T13:50:00+00:00", "2026-02-18T17:55:00+01:00", "CV2MXB"),
            hotel("Maritim Frankfurt", "Frankfurt", "2026-02-18", "2026-02-20", "MF-31188"),
            flight("Lufthansa", "LH1174", "FRA", "LIS", "2026-02-20T21:10:00+01:00", "2026-02-20T23:15:00+00:00", "CV2MXB"),
        ]),
        trip("TR-88195", "tvl_0705", "Visit Lisbon office", "booked", "2026-02-18", "2026-02-18", [
            rail("CP", "AP 122", "Porto Campanhã", "Lisboa Oriente", "2026-02-18T08:47:00+00:00", "2026-02-18T11:32:00+00:00"),
            rail("CP", "AP 137", "Lisboa Oriente", "Porto Campanhã", "2026-02-18T18:09:00+00:00", "2026-02-18T20:58:00+00:00"),
        ]),
        trip("TR-88201", "tvl_0519", null, "booked", "2026-02-18", "2026-02-21", [
            flight("Brussels Airlines", "SN3819", "BRU", "LIS", "2026-02-18T20:45:00+01:00", "2026-02-18T22:40:00+00:00", "J7KEUW"),
            hotel("Hotel Mundial", "Lisbon", "2026-02-18", "2026-02-21", "HM-55260"),
            flight("Brussels Airlines", "SN3812", "LIS", "BRU", "2026-02-21T11:25:00+00:00", "2026-02-21T15:15:00+01:00", "J7KEUW"),
        ]),
        trip("TR-88204", "tvl_0456", "Leixões terminal, soil survey", "booked", "2026-02-18", "2026-02-20", [
            flight("SAS", "SK2595", "CPH", "OPO", "2026-02-18T09:15:00+01:00", "2026-02-18T11:55:00+00:00", "XN4G9V"),
            hotel("Porto Palácio", "Porto", "2026-02-18", "2026-02-20", "PP-10442"),
            flight("SAS", "SK2596", "OPO", "CPH", "2026-02-20T12:45:00+00:00", "2026-02-20T17:20:00+01:00", "XN4G9V"),
        ]),
        trip("TR-88210", "tvl_0163", "Supplier visit", "booked", "2026-02-18", "2026-02-18", [
            rail("DSB", "IC 385", "København H", "Hamburg Hbf", "2026-02-18T07:26:00+01:00", "2026-02-18T12:05:00+01:00"),
            rail("DSB", "IC 398", "Hamburg Hbf", "København H", "2026-02-18T16:53:00+01:00", "2026-02-18T21:36:00+01:00"),
        ]),
        trip("TR-88219", "tvl_0349", "Client dinner and site visit", "booked", "2026-02-19", "2026-02-20", [
            flight("British Airways", "BA501", "LHR", "LIS", "2026-02-19T10:35:00+00:00", "2026-02-19T13:20:00+00:00", "B3SQHY"),
            flight("British Airways", "BA502", "LIS", "LHR", "2026-02-20T14:15:00+00:00", "2026-02-20T17:00:00+00:00", "B3SQHY"),
        ]),
        trip("TR-88233", "tvl_0271", "Kick-off metro extension (new date)", "booked", "2026-02-23", "2026-02-25", [
            flight("TAP Air Portugal", "TP751", "CPH", "LIS", "2026-02-23T06:55:00+01:00", "2026-02-23T09:45:00+00:00", "D5UCWR"),
            hotel("Vila Galé Ópera", "Lisbon", "2026-02-23", "2026-02-25", "VG220610"),
            flight("TAP Air Portugal", "TP754", "LIS", "CPH", "2026-02-25T12:35:00+00:00", "2026-02-25T17:10:00+01:00", "D5UCWR"),
        ]),
    ];

    const person = (id, fullName, email, mobile, department, office, emergencyContact) =>
        ({ id, fullName, email: email + "@nordhavn-eng.example", mobile, department, office, emergencyContact });
    const travellers = [
        person("tvl_0098", "Lars Nyborg", "lny", "+45 28 71 40 16", "Marine Structures", "Copenhagen", { name: "Hanne Nyborg", phone: "+45 28 71 40 22" }),
        person("tvl_0144", "Mette Kjærgaard", "mkj", "+45 40 19 83 27", "Rail & Metro", "Copenhagen", null),
        person("tvl_0163", "Camilla Juhl", "cju", "+45 51 22 09 74", "Procurement", "Copenhagen", null),
        person("tvl_0233", "Jonas Lindqvist", "jli", "+46 70 318 55 02", "Water & Environment", "Malmö", { name: "Eva Lindqvist", phone: "+46 70 318 55 90" }),
        person("tvl_0271", "Anders Holm", "aho", "+45 23 60 17 88", "Rail & Metro", "Copenhagen", null),
        person("tvl_0305", "Karen Østergaard", "koe", "+47 916 40 273", "Internal Audit", "Oslo", null),
        person("tvl_0349", "Peter Skov", "psk", "+44 7700 900318", "Business Development", "London", null),
        person("tvl_0388", "Henrik Dam", "hda", "+45 29 45 61 30", "Energy", "Copenhagen", null),
        person("tvl_0417", "Rasmus Toft", "rto", "+45 61 30 92 45", "Marine Structures", "Aarhus", { name: "Signe Toft", phone: "+45 61 30 92 11" }),
        person("tvl_0456", "Line Frandsen", "lfr", "+45 42 08 56 19", "Geotechnics", "Aarhus", null),
        person("tvl_0519", "Thea Winther", "twi", null, "Public Affairs", "Brussels", { name: "Marc Dubois", phone: "+32 475 60 12 88" }),
        person("tvl_0560", "Birgitte Vang", "bva", "+45 20 77 31 64", "Structural Monitoring", "Copenhagen", null),
        person("tvl_0612", "Mikkel Bach", "mba", "+49 151 2340 8871", "Business Development", "Munich", null),
        person("tvl_0702", "Sofia Almeida", "sal", "+351 912 480 337", "Finance", "Lisbon", { name: "Rui Almeida", phone: "+351 912 480 300" }),
        person("tvl_0705", "Inês Carvalho", "ica", "+351 936 114 052", "Water & Environment", "Porto", null),
    ];

    return {
        listTrips({ from, to }) {
            return { trips: trips.filter(t => t.startDate <= to && t.endDate >= from) };
        },
        getTraveller({ travellerId }) {
            const found = travellers.find(t => t.id === travellerId);
            if (!found) throw new Error("No traveller with id " + travellerId);
            return found;
        },
    };
}
