(now) => {
    const people = { K: "Katrin", J: "Jonas", O: "Oma", "-": null };
    // Each entry: day, then who drives there and who drives back; x = called off
    const series = [
        {
            key: "hb", title: "Handball training", child: "Mia", category: "sport", from: "17:00", to: "18:30", place: "Sporthalle Nord", addedBy: "Katrin",
            days: ["2026-08-25 KK", "2026-09-08 KJ", "2026-09-15 KK", "2026-09-22 OJ", "2026-09-29 KJ", "2026-10-06 KKx", "2026-10-27 KJ", "2026-11-03 OK", "2026-11-10 K-", "2026-11-17 KJ", "2026-11-24 OK", "2026-12-01 KJ", "2026-12-08 KJ", "2026-12-15 KK"],
        },
        {
            key: "sw", title: "Swimming", child: "Theo", category: "sport", from: "15:30", to: "16:30", place: "Stadtbad", addedBy: "Katrin",
            days: ["2026-09-02 OO", "2026-09-09 OO", "2026-09-16 OK", "2026-09-23 OO", "2026-09-30 KK", "2026-10-07 OO", "2026-10-28 OK", "2026-11-04 OO", "2026-11-11 OOx", "2026-11-18 KK", "2026-11-25 OO", "2026-12-02 OK", "2026-12-09 OO", "2026-12-16 OO"],
        },
        {
            key: "ma", title: "Handball match", child: "Mia", category: "sport", from: "11:00", to: "13:00", place: null, addedBy: "Jonas",
            days: ["2026-09-12 JJ", "2026-09-26 JJ", "2026-10-10 --", "2026-10-31 JJ", "2026-11-14 KK", "2026-11-28 J-", "2026-12-05 JJ", "2026-12-12 JJ"],
        },
        {
            key: "gu", title: "Guitar lesson", child: "Theo", category: "music", from: "16:15", to: "17:00", place: "Musikschule", addedBy: "Katrin",
            days: ["2026-09-07 KK", "2026-09-14 KK", "2026-09-21 KK", "2026-09-28 KJ", "2026-10-05 KK", "2026-11-02 KK", "2026-11-09 KJ", "2026-11-16 KK", "2026-11-23 KK", "2026-11-30 KK", "2026-12-07 KK", "2026-12-14 KK"],
        },
        { key: "pe", title: "Parents' evening, class 4b", child: "Theo", category: "school", from: "19:30", to: "21:00", place: "Grundschule am Park", addedBy: "Jonas", days: ["2026-09-17 --"] },
        { key: "or", title: "Orthodontist", child: "Mia", category: "health", from: "08:15", to: "08:45", place: "Praxis Dr. Behrens", addedBy: "Katrin", days: ["2026-09-24 KK", "2026-11-19 JJ"] },
        { key: "zo", title: "Zoo with Oma", child: null, category: "family", from: "10:00", to: "16:00", place: "Zoo", addedBy: "Oma", days: ["2026-10-14 --"] },
        { key: "fb", title: "Football tournament (school)", child: "Theo", category: "sport", from: "09:00", to: "14:00", place: "Sportplatz Süd", addedBy: "Jonas", days: ["2026-09-19 JK"] },
    ];
    const events = [];
    for (const s of series) {
        for (const entry of s.days) {
            const day = entry.slice(0, 10);
            const offset = day < "2026-10-25" ? "+02:00" : "+01:00";
            events.push({
                id: "fam-" + s.key + "-" + day.slice(5, 7) + day.slice(8, 10),
                title: s.title,
                child: s.child,
                category: s.category,
                start: day + "T" + s.from + ":00" + offset,
                end: day + "T" + s.to + ":00" + offset,
                place: s.place,
                driverThere: people[entry[11]],
                driverBack: people[entry[12]],
                cancelled: entry[13] === "x",
                addedBy: s.addedBy,
            });
        }
    }
    events.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            return { events: events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to) };
        },
    };
}
