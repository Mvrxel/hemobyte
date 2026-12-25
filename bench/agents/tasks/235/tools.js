(now) => {
    const person = (personId, name, email, organisation, fn, response = "confirmed") =>
        ({ personId, name, email, organisation, function: fn, response });
    const trip = {
        id: "DR-2026-017",
        title: "Economic delegation Indonesia and Vietnam",
        startDate: "2026-06-14",
        endDate: "2026-06-25",
        destinations: [{ city: "Jakarta", country: "Indonesia" }, { city: "Hanoi", country: "Vietnam" }],
        participants: [
            person("P-3101", "Dr. Monika Seidl", "monika.seidl@wirtschaft.example", "Ministry of Economic Affairs", "State Secretary, head of delegation"),
            person("P-3107", "Florian Achatz", "florian.achatz@wirtschaft.example", "Ministry of Economic Affairs", "Head of Foreign Trade"),
            person("P-3112", "Katharina Loibl", "katharina.loibl@wirtschaft.example", "Ministry of Economic Affairs", "Press officer"),
            person("P-3140", "Prof. Georg Weinzierl", "g.weinzierl@th-isarwinkel.example", "Isarwinkel University of Applied Sciences", "President"),
            person("P-3155", "Birgit Haslinger", "haslinger@haslinger-pumpen.example", "Haslinger Pumpen GmbH", "Managing director"),
            person("P-3158", "Thomas Kreitmeier", "t.kreitmeier@donaumed.example", "DonauMed AG", "Board member", "declined"),
            person("P-3163", "Dr. Selin Aydın", "selin.aydin@donaumed.example", "DonauMed AG", "Head of Asia Pacific"),
            person("P-3170", "Josef Rauscher", "j.rauscher@rauscher-holzbau.example", "Rauscher Holzbau KG", "Owner"),
            person("P-3174", "Annette Voggenreiter", "voggenreiter@ihk-region.example", "Chamber of Commerce", "Director International"),
            person("P-3181", "Markus Obermeier", "markus.obermeier@lechtal-solar.example", "Lechtal Solar GmbH", "Head of Sales"),
            person("P-3186", "Stefanie Bruckner", "s.bruckner@allgaeu-kaese.example", "Allgäu Käse eG", "Export manager", "no_answer"),
            person("P-3190", "Lorenz Huber", "lorenz.huber@messe-region.example", "Trade Fair Company", "Project lead Asia"),
            person("P-3195", "Verena Zirngibl", "verena.zirngibl@wirtschaft.example", "Ministry of Economic Affairs", "Trip coordination"),
        ],
    };
    const doc = (id, type, numberEnding, issuedOn, expiresOn) =>
        ({ id, type, issuingCountry: "DE", numberEnding, issuedOn, expiresOn });
    const documents = {
        "P-3101": [doc("D-7011", "passport", "K4T7", "2021-09-14", "2031-09-13")],
        "P-3107": [doc("D-7018", "id_card", "0M2F", "2019-05-06", "2029-05-05"), doc("D-7019", "passport", "R81C", "2016-10-19", "2026-10-18")],
        "P-3112": [doc("D-7023", "passport", "H3VN", "2023-02-27", "2033-02-26")],
        "P-3140": [doc("D-7040", "passport", "9LXP", "2015-08-04", "2025-08-03"), doc("D-7192", "passport", "T6GW", "2025-07-08", "2035-07-07")],
        "P-3155": [doc("D-7051", "passport", "F2ZJ", "2016-12-12", "2026-12-11")],
        "P-3158": [doc("D-7054", "passport", "C7RY", "2016-06-21", "2026-06-20")],
        "P-3163": [doc("D-7060", "passport", "V5KM", "2019-11-18", "2029-11-17"), doc("D-7061", "id_card", "3HTL", "2016-08-10", "2026-08-09")],
        "P-3170": [doc("D-7066", "passport", "N8WD", "2016-05-30", "2026-05-29"), doc("D-7067", "id_card", "6PCX", "2022-03-15", "2032-03-14")],
        "P-3174": [doc("D-7072", "passport", "J1FB", "2017-02-02", "2027-02-01")],
        "P-3181": [doc("D-7080", "passport", "Z4QH", "2016-08-25", "2026-08-24")],
        "P-3186": [doc("D-7085", "passport", "L9TR", "2016-11-03", "2026-11-02")],
        "P-3190": [doc("D-7091", "passport", "G6NV", "2020-01-22", "2030-01-21")],
        "P-3195": [doc("D-7097", "passport", "Y2CK", "2018-04-11", "2028-04-10")],
    };

    const national = {
        2026: [["2026-01-01", "New Year's Day"], ["2026-04-03", "Good Friday"], ["2026-04-06", "Easter Monday"], ["2026-05-01", "Labour Day"],
            ["2026-05-14", "Ascension Day"], ["2026-05-25", "Whit Monday"], ["2026-10-03", "German Unity Day"], ["2026-12-25", "Christmas Day"],
            ["2026-12-26", "Second Day of Christmas"]],
        2027: [["2027-01-01", "New Year's Day"], ["2027-03-26", "Good Friday"], ["2027-03-29", "Easter Monday"], ["2027-05-01", "Labour Day"],
            ["2027-05-06", "Ascension Day"], ["2027-05-17", "Whit Monday"], ["2027-10-03", "German Unity Day"], ["2027-12-25", "Christmas Day"],
            ["2027-12-26", "Second Day of Christmas"]],
    };
    const corpusChristi = { 2026: "2026-06-04", 2027: "2027-05-27" };
    const regional = {
        BY: y => [[y + "-01-06", "Epiphany"], [corpusChristi[y], "Corpus Christi"], [y + "-08-15", "Assumption Day"], [y + "-11-01", "All Saints' Day"]],
        BW: y => [[y + "-01-06", "Epiphany"], [corpusChristi[y], "Corpus Christi"], [y + "-11-01", "All Saints' Day"]],
        NW: y => [[corpusChristi[y], "Corpus Christi"], [y + "-11-01", "All Saints' Day"]],
        BE: y => [[y + "-03-08", "International Women's Day"]],
        HH: y => [[y + "-10-31", "Reformation Day"]],
    };
    let sent = 0;

    return {
        getTrip({ tripId }) {
            if (tripId !== trip.id) throw new Error("Trip " + tripId + " not found");
            return trip;
        },
        listTravelDocuments({ personId }) {
            if (!documents[personId]) throw new Error("Unknown person " + personId);
            return { documents: documents[personId] };
        },
        listPublicHolidays({ state, year }) {
            if (!regional[state]) throw new Error("Unknown state " + state);
            if (!national[year]) throw new Error("No holidays available for " + year);
            const list = [...national[year], ...regional[state](year)].map(([date, name]) => ({ date, name }));
            return { holidays: list.sort((a, b) => a.date < b.date ? -1 : 1) };
        },
        sendEmail({ to, subject, body }) {
            if (!to || !to.includes("@")) throw new Error("Invalid recipient address");
            if (!subject || !body) throw new Error("Subject and body must not be empty");
            sent++;
            return { messageId: "msg-" + (58200 + sent) };
        },
    };
}
