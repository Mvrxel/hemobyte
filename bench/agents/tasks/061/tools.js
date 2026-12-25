(now) => {
    const holidays = [
        ["2026-01-01", "New Year's Day", "Neujahr", null],
        ["2026-01-06", "Epiphany", "Heilige Drei Könige", ["DE-BW", "DE-BY", "DE-ST"]],
        ["2026-03-08", "International Women's Day", "Internationaler Frauentag", ["DE-BE", "DE-MV"]],
        ["2026-04-03", "Good Friday", "Karfreitag", null],
        ["2026-04-05", "Easter Sunday", "Ostersonntag", ["DE-BB"]],
        ["2026-04-06", "Easter Monday", "Ostermontag", null],
        ["2026-05-01", "Labour Day", "Tag der Arbeit", null],
        ["2026-05-14", "Ascension Day", "Christi Himmelfahrt", null],
        ["2026-05-24", "Whit Sunday", "Pfingstsonntag", ["DE-BB"]],
        ["2026-05-25", "Whit Monday", "Pfingstmontag", null],
        ["2026-06-04", "Corpus Christi", "Fronleichnam", ["DE-BW", "DE-BY", "DE-HE", "DE-NW", "DE-RP", "DE-SL"]],
        ["2026-08-15", "Assumption Day", "Mariä Himmelfahrt", ["DE-BY", "DE-SL"]],
        ["2026-09-20", "World Children's Day", "Weltkindertag", ["DE-TH"]],
        ["2026-10-03", "German Unity Day", "Tag der Deutschen Einheit", null],
        ["2026-10-31", "Reformation Day", "Reformationstag", ["DE-BB", "DE-HB", "DE-HH", "DE-MV", "DE-NI", "DE-SH", "DE-SN", "DE-ST", "DE-TH"]],
        ["2026-11-01", "All Saints' Day", "Allerheiligen", ["DE-BW", "DE-BY", "DE-NW", "DE-RP", "DE-SL"]],
        ["2026-11-18", "Repentance and Prayer Day", "Buß- und Bettag", ["DE-SN"]],
        ["2026-12-25", "Christmas Day", "Erster Weihnachtstag", null],
        ["2026-12-26", "Boxing Day", "Zweiter Weihnachtstag", null],
    ].map(h => ({ date: h[0], name: h[1], localName: h[2], regions: h[3] }));
    const marta = { id: "p_2", name: "Marta Nowak", email: "marta@lindwurm-apps.example" };
    const jonas = { id: "p_3", name: "Jonas Brandl", email: "jonas@lindwurm-apps.example" };
    const lena = { id: "p_1", name: "Lena Hofer", email: "lena@lindwurm-apps.example" };
    const emre = { id: "p_4", name: "Emre Aydin", email: "emre@lindwurm-apps.example" };
    const timeOff = [
        { id: "to_118", person: lena, kind: "vacation", from: "2026-02-16", to: "2026-02-20", status: "approved", note: "Skiing", requestedAt: "2025-12-02T10:12:00Z" },
        { id: "to_121", person: marta, kind: "vacation", from: "2026-04-07", to: "2026-04-10", status: "approved", note: "Easter holidays with the kids", requestedAt: "2026-01-14T08:31:00Z" },
        { id: "to_123", person: jonas, kind: "training", from: "2026-04-27", to: "2026-04-28", status: "approved", note: "Translation tools course in Vienna", requestedAt: "2026-01-29T13:47:00Z" },
        { id: "to_126", person: emre, kind: "vacation", from: "2026-04-20", to: "2026-05-08", status: "approved", note: null, requestedAt: "2026-02-03T16:20:00Z" },
        { id: "to_127", person: jonas, kind: "vacation", from: "2026-05-04", to: "2026-05-04", status: "declined", note: "Long weekend", requestedAt: "2026-02-09T09:02:00Z" },
        { id: "to_130", person: marta, kind: "vacation", from: "2026-05-15", to: "2026-05-15", status: "approved", note: null, requestedAt: "2026-02-25T11:55:00Z" },
        { id: "to_131", person: lena, kind: "vacation", from: "2026-05-15", to: "2026-05-15", status: "pending", note: "If someone else is in", requestedAt: "2026-03-19T14:08:00Z" },
        { id: "to_132", person: jonas, kind: "vacation", from: "2026-05-26", to: "2026-06-05", status: "approved", note: "Sardinia", requestedAt: "2026-03-20T07:40:00Z" },
        { id: "to_133", person: emre, kind: "parental", from: "2026-07-01", to: "2026-08-31", status: "approved", note: null, requestedAt: "2026-03-23T12:26:00Z" },
    ];
    return {
        listPublicHolidays({ country, year }) {
            if (country !== "DE" || year !== 2026) throw new Error("No holiday data for " + country + " " + year);
            return { holidays };
        },
        listTimeOff({ from, to, status }) {
            if (from > to) throw new Error("`from` must not be after `to`");
            return { timeOff: timeOff.filter(t => t.from <= to && t.to >= from && (!status || t.status === status)) };
        },
    };
}
