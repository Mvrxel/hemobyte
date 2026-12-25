(now) => {
    const people = [
        // id, first name, last name, born, nationality, email, phone, passport number, issued, expires, meal
        ["trv_101", "Alan", "Pickersgill", "1951-03-18", "GB", "alan.pickersgill@example.com", "+44 1632 960101", "533018724", "2015-10-11", "2026-07-11", null],
        ["trv_102", "Judith", "Pickersgill", "1953-08-02", "GB", null, "+44 1632 960101", "561120938", "2019-02-20", "2029-02-20", "vegetarian"],
        ["trv_103", "Gemma", "Thackray", "1984-11-27", "GB", "gemma.thackray@example.com", "+44 7700 900310", "578340116", "2021-06-14", "2031-06-14", null],
        ["trv_104", "Lee", "Thackray", "1982-01-09", "GB", "lee.thackray@example.com", null, "540277301", "2016-05-20", "2026-05-20", null],
        ["trv_105", "Ellie", "Thackray", "2013-04-05", "GB", null, null, "566091842", "2021-04-28", "2026-04-28", null],
        ["trv_106", "Noah", "Thackray", "2024-09-30", "GB", null, null, null, null, null, null],
        ["trv_107", "Stephen", "Holroyd", "1968-06-21", "GB", "s.holroyd@example.com", "+44 7700 900355", "536640215", "2016-03-02", "2026-03-02", null],
        ["trv_108", "Priya", "Nair", "1979-12-12", "GB", "priya.nair@example.com", "+44 7700 900362", "590217733", "2023-08-09", "2033-08-09", "vegetarian"],
        ["trv_109", "Dev", "Nair", "1977-02-25", "GB", "dev.nair@example.com", null, "541908820", "2016-08-17", "2026-08-17", "vegetarian"],
        ["trv_110", "Margaret", "Fenwick", "1957-07-14", "GB", "fenwicks@example.com", "+44 1632 960177", "538812094", "2016-04-19", "2026-04-19", null],
        ["trv_111", "George", "Fenwick", "1954-10-03", "GB", "fenwicks@example.com", "+44 1632 960177", "537455160", "2016-03-29", "2026-03-29", "diabetic"],
        ["trv_112", "Siobhán", "Daly", "1972-05-30", "IE", "siobhan.daly@example.com", "+44 7700 900381", "PB4471920", "2016-04-02", "2026-04-02", null],
        ["trv_113", "Martin", "Daly", "1970-09-08", "GB", null, "+44 7700 900382", "540993017", "2016-05-30", "2026-05-30", null],
        ["trv_114", "Owen", "Carr", "1990-01-17", "GB", "owen.carr@example.com", "+44 7700 900394", "544120668", "2016-10-02", "2026-10-02", null],
        ["trv_115", "Lucia", "Marchetti", "1991-07-22", "IT", "lucia.marchetti@example.com", "+44 7700 900395", "YB7730215", "2016-09-03", "2026-09-03", null],
        ["trv_116", "Rachel", "Birtwhistle", "1986-03-11", "GB", "rachel.b@example.com", "+44 7700 900402", "571238806", "2020-01-22", "2030-01-22", null],
        ["trv_117", "Simon", "Birtwhistle", "1985-08-19", "GB", "simon.b@example.com", "+44 7700 900403", "549006127", "2017-05-06", "2027-05-06", null],
        ["trv_118", "Zoe", "Birtwhistle", "2016-12-01", "GB", null, null, null, null, null, "no dairy"],
        ["trv_119", "Brian", "Lofthouse", "1949-02-06", "GB", null, "+44 1632 960230", "542360951", "2016-06-30", "2026-06-30", null],
        ["trv_120", "Hazel", "Lofthouse", "1950-11-15", "GB", null, "+44 1632 960230", "569913402", "2019-11-12", "2029-11-12", null],
        ["trv_121", "Tobias", "Kern", "1988-04-29", "DE", "t.kern@example.com", "+44 7700 900418", "C4F7H2K91", "2016-07-08", "2026-07-08", null],
        ["trv_122", "Amelia", "Stott", "1993-10-10", "GB", "amelia.stott@example.com", "+44 7700 900419", "546671205", "2017-01-25", "2027-01-25", "vegan"],
    ];
    const travellers = people.map(p => ({
        id: p[0],
        firstName: p[1],
        lastName: p[2],
        dateOfBirth: p[3],
        nationality: p[4],
        email: p[5],
        phone: p[6],
        passport: p[7] === null ? null : { number: p[7], issuedOn: p[8], expiresOn: p[9] },
        mealPreference: p[10],
    }));

    const countries = {
        AE: "United Arab Emirates", ES: "Spain", IS: "Iceland", IT: "Italy", JP: "Japan", KE: "Kenya", MA: "Morocco",
        MX: "Mexico", NZ: "New Zealand", TH: "Thailand", US: "United States", VN: "Vietnam", ZA: "South Africa",
    };
    const trips = [
        // status, travellers (first one is the lead), country, city, departs, arrives, returns, price, balance due
        ["confirmed", [122], "MX", "Mérida", "2026-01-06", "2026-01-06", "2026-01-20", 2140, null],
        ["confirmed", [101, 102], "TH", "Bangkok", "2026-01-24", "2026-01-25", "2026-02-08", 5380, null],
        ["confirmed", [103, 104, 105, 106], "ES", "Tenerife", "2026-01-31", "2026-01-31", "2026-02-14", 4215.5, null],
        ["confirmed", [119, 120], "NZ", "Christchurch", "2026-02-03", "2026-02-05", "2026-02-26", 9870, null],
        ["cancelled", [107], "AE", "Dubai", "2026-02-07", "2026-02-07", "2026-02-12", 1690, null],
        ["confirmed", [107, 108], "US", "New York", "2026-02-12", "2026-02-12", "2026-02-17", 3260, null],
        ["confirmed", [116, 117], "AE", "Dubai", "2026-02-14", "2026-02-14", "2026-02-21", 3845, "2026-01-17"],
        ["confirmed", [110, 111], "ZA", "Cape Town", "2026-02-20", "2026-02-21", "2026-03-07", 6420, "2026-01-23"],
        ["confirmed", [108, 109], "IS", "Reykjavík", "2026-02-26", "2026-02-26", "2026-03-02", 2475, "2026-01-29"],
        ["confirmed", [113, 112], "ES", "Málaga", "2026-03-05", "2026-03-05", "2026-03-12", 1580, "2026-02-05"],
        ["option", [121, 122], "VN", "Ho Chi Minh City", "2026-03-10", "2026-03-11", "2026-03-24", 4390, null],
        ["confirmed", [114, 115], "VN", "Hanoi", "2026-03-14", "2026-03-15", "2026-03-28", 4710, "2026-02-14"],
        ["confirmed", [122], "IT", "Bologna", "2026-03-19", "2026-03-19", "2026-03-23", 720, "2026-02-19"],
        ["confirmed", [107], "MA", "Marrakech", "2026-03-21", "2026-03-21", "2026-03-25", 890, "2026-02-21"],
        ["confirmed", [116, 117, 118], "KE", "Nairobi", "2026-03-27", "2026-03-28", "2026-04-09", 8930, "2026-02-27"],
        ["confirmed", [115, 114], "IT", "Verona", "2026-04-02", "2026-04-02", "2026-04-07", 1105, "2026-03-02"],
        ["confirmed", [109, 108], "JP", "Osaka", "2026-04-11", "2026-04-12", "2026-04-25", 7240, "2026-03-11"],
        ["option", [101, 102], "AE", "Abu Dhabi", "2026-05-02", "2026-05-02", "2026-05-09", 3310, null],
    ];
    const bookings = trips.map((t, i) => ({
        id: "bkg_" + (880 + i * 3),
        reference: "HT-26" + (114 + i * 7),
        status: t[0],
        leadTravellerId: "trv_" + t[1][0],
        travellerIds: t[1].map(n => "trv_" + n),
        destination: { countryCode: t[2], country: countries[t[2]], city: t[3] },
        departureDate: t[4],
        arrivalDate: t[5],
        returnDate: t[6],
        totalPrice: t[7],
        balanceDueOn: t[8],
    }));

    // visa, months, counted from, blank pages
    const rules = {
        AE: ["none", 6, "arrival", 1],
        JP: ["none", 0, "departure", 1],
        KE: ["online_authorisation", 6, "arrival", 2],
        MA: ["none", 3, "arrival", 1],
        MX: ["none", 0, "departure", 1],
        NZ: ["online_authorisation", 3, "departure", 1],
        TH: ["none", 6, "arrival", 1],
        US: ["online_authorisation", 0, "departure", 1],
        VN: ["none", 6, "arrival", 2],
        ZA: ["none", 1, "departure", 2],
    };
    const europe = ["ES", "IS", "IT"];
    const euCitizens = ["IE", "IT", "DE"];

    return {
        listBookings({ departFrom, departTo, status, page = 1 }) {
            const found = bookings.filter(b =>
                (!departFrom || b.departureDate >= departFrom) &&
                (!departTo || b.departureDate <= departTo) &&
                (!status || b.status === status));
            return { bookings: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        getTraveller({ travellerId }) {
            const found = travellers.filter(t => t.id === travellerId)[0];
            if (!found) throw new Error("No traveller with id " + travellerId);
            return found;
        },
        getEntryRules({ countryCode, nationality }) {
            if (!countries[countryCode]) throw new Error("No entry rules for country " + countryCode);
            if (euCitizens.concat("GB").indexOf(nationality) === -1) throw new Error("No entry rules for nationality " + nationality);
            const rule = europe.indexOf(countryCode) === -1
                ? rules[countryCode]
                : euCitizens.indexOf(nationality) === -1 ? ["none", 3, "departure", 1] : ["none", 0, "departure", 0];
            return {
                countryCode,
                nationality,
                visa: rule[0],
                passportValidityMonths: rule[1],
                countedFrom: rule[2],
                blankPages: rule[3],
                lastChecked: "2026-01-05",
            };
        },
    };
}
