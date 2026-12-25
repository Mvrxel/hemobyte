(now) => {
    const responses = [
        ["2026-05-18T17:02:11Z", "Tamsin Hocking", "tamsin.hocking@example.com", "07700 900112", 1, true, null],
        ["2026-05-18T17:40:52Z", "Rob Penhale", "Rob.Penhale@example.com", null, 2, true, "Can bring a trailer"],
        ["2026-05-18T19:15:03Z", "Aisha Mahmood", "aisha.m@example.org", "07700 900145", 1, false, null],
        ["2026-05-19T06:58:40Z", "Will Carne", "will@carneboats.example", "07700 900168", 1, true, null],
        ["2026-05-19T12:21:09Z", "Gwen Tallack", "gwen.tallack@example.com", null, 3, false, "Two kids, 8 and 11"],
        ["2026-05-20T08:03:31Z", "Derek Mumford", "derek_mumford@example.net", "07700 900190", 1, false, null],
        ["2026-05-21T20:44:17Z", "Lowenna Bray", "LOWENNA.BRAY@EXAMPLE.COM", null, 1, false, null],
        ["2026-05-22T09:30:00Z", "Peter Saltmarsh", "p.saltmarsh@example.org", "07700 900203", 2, true, null],
        ["2026-05-22T21:12:48Z", "Chloe Nankervis", "chloe.nankervis@example.com", null, 1, false, "Only until 12"],
        ["2026-05-23T10:05:26Z", "Marek Zielinski", "marek.zielinski@example.net", "07700 900217", 4, true, null],
        ["2026-05-24T15:37:55Z", "Joyce Pengelly", "joyce.pengelly@example.com", "01736 555 0136", 1, false, "I'll do the tea"],
        ["2026-05-25T18:20:14Z", "Sam Okafor", "sam.okafor@example.org", null, 1, false, null],
        ["2026-05-26T07:49:02Z", "Hattie Rowe", "hattie.rowe@example.com", "07700 900233", 2, false, null],
        ["2026-05-27T19:58:36Z", "Ed Trembath", "ed.trembath@example.net", null, 1, true, null],
        ["2026-05-29T11:11:20Z", "Marek Zielinski", "Marek.Zielinski@example.net", "07700 900217", 5, true, "We are five now"],
        ["2026-05-30T16:26:43Z", "Nina Vickery", "nina.vickery@example.com", "07700 900251", 1, false, null],
        ["2026-06-01T20:02:08Z", "Callum Prideaux", "callum.prideaux@example.org", null, 2, false, null],
        ["2026-06-02T06:35:59Z", "Ros Tregenza", "ros@tregenzapottery.example", "01736 555 0162", 1, true, null],
        ["2026-06-03T13:14:27Z", "Imogen Hale", "Imogen.Hale@example.com", null, 1, false, "Vegetarian, if there is a barbecue"],
        ["2026-06-03T21:50:33Z", "Callum Prideaux", "callum.prideaux@example.org", "07700 900266", 3, false, null],
        ["2026-06-04T08:18:45Z", "Bea Lanyon", "bea.lanyon@example.net", "07700 900279", 2, true, null],
    ].map(([submittedAt, name, email, phone, groupSize, bringsTools, comment], i) => ({ id: "resp_" + (61 + i), submittedAt, name, email, phone, groupSize, bringsTools, comment }));
    const guests = rows => rows.map(([email, response, name = null]) => ({ email, name, response }));
    const events = [
        {
            id: "evt_c18", title: "Beach clean: planning", start: "2026-06-03T19:00:00+01:00", end: "2026-06-03T20:00:00+01:00", location: "The Old Lifeboat House",
            guests: guests([["joyce.pengelly@example.com", "accepted", "Joyce Pengelly"], ["will@carneboats.example", "accepted", "Will Carne"], ["bea.lanyon@example.net", "declined", "Bea Lanyon"]]),
        },
        {
            id: "evt_c25", title: "Beach clean at Marazion", start: "2026-06-13T10:00:00+01:00", end: "2026-06-13T13:00:00+01:00", location: "Slipway by the car park, Marazion",
            guests: guests([
                ["joyce.pengelly@example.com", "accepted", "Joyce Pengelly"],
                ["will@carneboats.example", "accepted", "Will Carne"],
                ["tamsin.hocking@example.com", "accepted", "Tamsin Hocking"],
                ["rob.penhale@example.com", "accepted"],
                ["aisha.m@example.org", "needsAction"],
                ["gwen.tallack@example.com", "accepted", "Gwen Tallack"],
                ["lowenna.bray@example.com", "tentative", "Lowenna Bray"],
                ["p.saltmarsh@example.org", "accepted"],
                ["chloe.nankervis@example.com", "accepted", "Chloe Nankervis"],
                ["sam.okafor@example.org", "declined", "Sam Okafor"],
                ["hattie.rowe@example.com", "needsAction", "Hattie Rowe"],
                ["nina.vickery@example.com", "accepted"],
                ["ros@tregenzapottery.example", "accepted", "Ros Tregenza"],
                ["warden@mountsbaytrust.example", "accepted", "Mount's Bay Trust"],
            ]),
        },
        {
            id: "evt_c31", title: "Fran's birthday", start: "2026-06-13T19:00:00+01:00", end: "2026-06-13T23:00:00+01:00", location: "Fran's garden",
            guests: guests([["fran.keast@example.com", "accepted", "Fran Keast"], ["ed.trembath@example.net", "accepted", "Ed Trembath"]]),
        },
        {
            id: "evt_c36", title: "Return the litter pickers", start: "2026-06-15T09:00:00+01:00", end: "2026-06-15T09:30:00+01:00", location: "Council depot, Long Rock", guests: [],
        },
    ];
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        getFormResponses({ title }) {
            if (typeof title !== "string" || title.trim().toLowerCase() !== "beach clean june") throw new Error("You have no form with the title " + title);
            return { formId: "form_2k9", title: "Beach clean June", responses };
        },
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            return { events: events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to) };
        },
    };
}
