(now) => {
    const listings = [
        { id: "home_4471", title: "Casa Lavanda", town: "Rovinj", sleeps: 6, basePrice: 128, cleaningFee: 70, status: "active" },
        { id: "home_4472", title: "Studio Marina", town: "Rovinj", sleeps: 2, basePrice: 74, cleaningFee: 35, status: "active" },
        { id: "home_4490", title: "Casa Fico", town: "Bale", sleeps: 4, basePrice: 96, cleaningFee: 55, status: "paused" },
    ];

    // seasons: from, to, price
    const seasons = {
        home_4471: [["2026-06-13", "2026-07-10", 148], ["2026-07-11", "2026-08-22", 186], ["2026-08-23", "2026-09-12", 154]],
        home_4472: [["2026-06-13", "2026-07-10", 88], ["2026-07-11", "2026-08-22", 109], ["2026-08-23", "2026-09-12", 92]],
        home_4490: [["2026-07-11", "2026-08-22", 132]],
    };
    const ownPrices = {
        home_4471: { "2026-07-17": 172, "2026-08-14": 225, "2026-08-15": 225 },
        home_4472: { "2026-08-14": 135, "2026-08-15": 135 },
        home_4490: {},
    };
    // first night, last night, status, reservation, note
    const taken = {
        home_4471: [
            ["2026-05-23", "2026-05-29", "booked", "res_80311", null],
            ["2026-07-04", "2026-07-10", "booked", "res_80342", null],
            ["2026-07-18", "2026-07-24", "booked", "res_80297", null],
            ["2026-08-01", "2026-08-06", "blocked", null, "Nonna and the cousins"],
            ["2026-08-22", "2026-08-27", "booked", "res_80355", null],
            ["2026-09-05", "2026-09-11", "booked", "res_80360", null],
        ],
        home_4472: [
            ["2026-07-03", "2026-07-05", "booked", "res_80348", null],
            ["2026-07-25", "2026-08-07", "booked", "res_80320", null],
        ],
        home_4490: [
            ["2026-07-01", "2026-08-31", "blocked", null, "new bathroom"],
        ],
    };

    const two = n => (n < 10 ? "0" : "") + n;
    const monthLength = { 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31 };
    const calendars = {};
    listings.forEach(listing => {
        const nights = [];
        for (let month = 3; month <= 10; month++) {
            for (let day = 1; day <= monthLength[month]; day++) {
                const date = "2026-" + two(month) + "-" + two(day);
                const season = seasons[listing.id].filter(s => date >= s[0] && date <= s[1])[0];
                const stay = taken[listing.id].filter(t => date >= t[0] && date <= t[1])[0];
                nights.push({
                    date,
                    price: ownPrices[listing.id][date] || (season ? season[2] : listing.basePrice),
                    status: stay ? stay[2] : "available",
                    minimumStay: season ? 5 : 3,
                    reservationId: stay ? stay[3] : null,
                    ownerNote: stay ? stay[4] : null,
                });
            }
        }
        calendars[listing.id] = nights;
    });
    const calendarOf = listingId => {
        if (!calendars[listingId]) throw new Error("No listing with id " + listingId);
        return calendars[listingId];
    };

    return {
        listListings() {
            return { listings };
        },
        getCalendar({ listingId, from, to }) {
            const nights = calendarOf(listingId).filter(n => n.date >= from && n.date <= to);
            if (nights.length > 31) throw new Error("At most 31 nights per call");
            return { listingId, nights: nights.map(n => ({ ...n })) };
        },
        updateNightPrices({ listingId, nights }) {
            const calendar = calendarOf(listingId);
            if (nights.length > 10) throw new Error("At most 10 nights per call");
            const targets = nights.map(change => {
                const night = calendar.filter(n => n.date === change.date)[0];
                if (!night) throw new Error("No such night: " + change.date);
                if (night.status !== "available") throw new Error("Night " + change.date + " is " + night.status);
                if (typeof change.price !== "number" || !(change.price > 0)) throw new Error("Invalid price for " + change.date);
                return night;
            });
            targets.forEach((night, i) => {
                night.price = nights[i].price;
            });
            return { listingId, updated: targets.length };
        },
    };
}
