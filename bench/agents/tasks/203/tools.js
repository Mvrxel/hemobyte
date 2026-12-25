(now) => {
    const employee = (id, name, email, department, extension, mobile) =>
        ({ id, name, email: email + "@rheumed.example", department, extension, mobile });
    const employees = [
        employee("E10233", "Claudia Zbinden", "claudia.zbinden", "Procurement", "4417", "+41 79 555 01 12"),
        employee("E10871", "Matthias Oberholzer", "matthias.oberholzer", "Quality Assurance", "2250", null),
        employee("E11020", "Nadine Favre", "nadine.favre", "Legal", "3108", "+41 79 555 01 47"),
        employee("E11394", "Luca Bernasconi", "luca.bernasconi", "Facilities", null, "+41 79 555 01 63"),
        employee("E11702", "Sandra Wyss", "sandra.wyss", "Clinical Operations", "2864", null),
        employee("E12045", "Thomas Keller", "thomas.keller", "IT Infrastructure", "1530", "+41 79 555 01 88"),
        employee("E12311", "Anja Huber", "anja.huber", "Communications", "3340", null),
        employee("E12467", "David Schmid", "david.schmid", "Quality Assurance", "2256", null),
        employee("E12790", "Selina Graf", "selina.graf", "Sales Switzerland", "6105", "+41 79 555 01 91"),
    ];
    const contact = (name, email, company, jobTitle) => ({ email, name, company, jobTitle });
    const contacts = [
        contact("Reto Stalder", "reto.stalder@stalder-lifte.example", "Stalder Aufzüge AG", "Service Manager"),
        contact("Ursula Brandt", "ursula.brandt@pharmapack.example", "PharmaPack GmbH", "Key Account Manager"),
        contact("Igor Kowalczyk", "igor.kowalczyk@pharmapack.example", "PharmaPack GmbH", "Quality Manager"),
        contact("Elena Marchetti", "elena.marchetti@pharmapack.example", "PharmaPack GmbH", null),
        contact("Philippe Morel", "philippe.morel@labonord.example", "Labonord SA", "Sales Director"),
        contact("Hanna Kuster", "hanna.kuster@labonord.example", "Labonord SA", null),
        contact("Daniel Rüegg", "daniel.rueegg@alpnetz.example", "Alpnetz AG", "Consultant"),
        contact("Simon Aebi", "simon.aebi@alpnetz.example", "Alpnetz AG", "Network Engineer"),
        contact("Priyanka Rao", "priyanka.rao@alpnetz.example", "Alpnetz AG", "Security Engineer"),
        contact("Dr. Beatrice Lang", "b.lang@langpartner.example", "Lang & Partner Rechtsanwälte", "Partner"),
        contact("Oliver Hess", "o.hess@langpartner.example", "Lang & Partner Rechtsanwälte", "Associate"),
        contact("Fatima Idrissi", "fatima.idrissi@cleanteam.example", "Cleanteam Services AG", "Regional Manager"),
        contact("Prof. Andrew Whitfield", "a.whitfield@unihospital-north.example", "University Hospital North", "Principal Investigator"),
        contact("Marta Nowak", "marta.nowak@trialwatch.example", "TrialWatch CRO", "Clinical Monitor"),
        contact("Jean-Marc Perrin", "jm.perrin@helvassur.example", "Helvassur SA", "Broker"),
        contact("Corinne Aeschlimann", "c.aeschlimann@seeklinik.example", "Seeklinik Horgen", "Head of Purchasing"),
    ];

    const inside = email => {
        const e = employees.find(x => x.email === email + "@rheumed.example");
        return { name: e.name, email: e.email, external: false, response: "accepted", attendance: "inPerson" };
    };
    const guest = (email, response = "accepted", attendance = "inPerson") => {
        const c = contacts.find(x => x.email === email);
        return { name: c.name, email, external: true, response, attendance };
    };
    const event = (id, title, site, day, start, end, room, host, attendees, status = "confirmed") => ({
        id, title, site,
        start: day + "T" + start + ":00+02:00", end: day + "T" + end + ":00+02:00",
        room, organizerEmail: host + "@rheumed.example", attendees, status,
    });
    const events = [
        event("ev-30418", "Lab tour for new suppliers", "basel", "2026-10-06", "10:00", "11:00", "C1.02", "claudia.zbinden", [
            guest("philippe.morel@labonord.example"),
        ]),
        event("ev-30551", "Lift maintenance contract 2027", "basel", "2026-10-07", "08:30", "09:30", "B2.04", "luca.bernasconi", [
            guest("reto.stalder@stalder-lifte.example"), inside("claudia.zbinden"),
        ]),
        event("ev-30207", "QA weekly", "basel", "2026-10-07", "08:30", "09:00", "C1.05", "matthias.oberholzer", [
            inside("david.schmid"),
        ]),
        event("ev-30562", "Supplier audit: preparation", "basel", "2026-10-07", "09:00", "12:00", "C1.11", "matthias.oberholzer", [
            inside("david.schmid"),
            guest("ursula.brandt@pharmapack.example"),
            guest("igor.kowalczyk@pharmapack.example"),
            guest("elena.marchetti@pharmapack.example", "declined"),
        ]),
        event("ev-30570", "Framework agreement lab consumables", "basel", "2026-10-07", "09:30", "10:30", "A3.02", "claudia.zbinden", [
            guest("philippe.morel@labonord.example"),
            guest("hanna.kuster@labonord.example", "tentative"),
            inside("nadine.favre"),
        ]),
        event("ev-30574", "Network refresh: questions on the offer", "basel", "2026-10-07", "10:00", "11:00", null, "thomas.keller", [
            guest("daniel.rueegg@alpnetz.example", "accepted", "online"),
        ]),
        event("ev-30581", "Patent opposition: strategy", "basel", "2026-10-07", "10:30", "11:30", "D4.01", "nadine.favre", [
            guest("b.lang@langpartner.example"),
            guest("o.hess@langpartner.example", "accepted", "online"),
        ]),
        event("ev-30498", "Cleaning services: yearly review", "basel", "2026-10-07", "11:00", "12:00", "B2.04", "luca.bernasconi", [
            guest("fatima.idrissi@cleanteam.example"),
        ], "cancelled"),
        event("ev-30212", "One-to-one Nadine / Anja", "basel", "2026-10-07", "11:30", "12:15", "D4.03", "nadine.favre", [
            inside("anja.huber"),
        ]),
        event("ev-30585", "Packaging line: claims 2026", "basel", "2026-10-07", "13:00", "14:00", "A3.02", "claudia.zbinden", [
            guest("ursula.brandt@pharmapack.example"), inside("matthias.oberholzer"),
        ]),
        event("ev-30533", "Study CT-118: site visit", "basel", "2026-10-07", "13:30", "15:00", "C2.07", "sandra.wyss", [
            guest("a.whitfield@unihospital-north.example"),
            guest("marta.nowak@trialwatch.example", "needsAction"),
        ]),
        event("ev-30590", "Firewall migration workshop", "basel", "2026-10-07", "14:00", "16:30", "B1.09", "thomas.keller", [
            guest("simon.aebi@alpnetz.example"),
            guest("priyanka.rao@alpnetz.example"),
        ]),
        event("ev-30219", "Rehearsal town hall", "basel", "2026-10-07", "15:00", "16:00", "Auditorium", "anja.huber", [
            inside("sandra.wyss"), inside("thomas.keller"),
        ]),
        event("ev-30593", "Insurance renewal 2027", "basel", "2026-10-07", "15:30", "16:30", "D4.03", "nadine.favre", [
            guest("jm.perrin@helvassur.example"),
        ]),
        event("ev-30601", "Catering tender: tasting", "basel", "2026-10-07", "16:00", "17:00", "Canteen", "luca.bernasconi", [
            { name: "Giulia Conti", email: "giulia.conti@tavolata.example", external: true, response: "accepted", attendance: "inPerson" },
            inside("anja.huber"),
        ]),
        event("ev-30577", "Yearly talk Seeklinik", "zurich", "2026-10-07", "10:00", "11:30", "Z-01", "selina.graf", [
            guest("c.aeschlimann@seeklinik.example"),
        ]),
        event("ev-30612", "Lift maintenance: walk-through", "basel", "2026-10-08", "07:30", "08:30", "Lobby", "luca.bernasconi", [
            guest("reto.stalder@stalder-lifte.example"),
        ]),
    ];

    const pass = (id, visitorName, visitorEmail, site, validOn, status, licensePlate = null) =>
        ({ id, visitorName, visitorEmail, site, validOn, status, licensePlate });
    const passes = [
        pass("VP-7702", "Philippe Morel", "philippe.morel@labonord.example", "basel", "2026-10-06", "issued"),
        pass("VP-7731", "Reto Stalder", "reto.stalder@stalder-lifte.example", "basel", "2026-10-07", "issued", "BL 204 118"),
        pass("VP-7735", "Ursula Brandt", "Ursula.Brandt@pharmapack.example", "basel", "2026-10-07", "issued"),
        pass("VP-7736", "Igor Kowalczyk", "Igor.Kowalczyk@pharmapack.example", "basel", "2026-10-07", "issued"),
        pass("VP-7737", "Elena Marchetti", "Elena.Marchetti@pharmapack.example", "basel", "2026-10-07", "cancelled"),
        pass("VP-7740", "Philippe Morel", "philippe.morel@labonord.example", "basel", "2026-10-07", "requested", "VD 88 402"),
        pass("VP-7741", "Beatrice Lang", "b.lang@langpartner.example", "basel", "2026-10-07", "requested"),
        pass("VP-7718", "Fatima Idrissi", "fatima.idrissi@cleanteam.example", "basel", "2026-10-07", "issued"),
        pass("VP-7744", "Andrew Whitfield", "a.whitfield@unihospital-north.example", "basel", "2026-10-07", "issued"),
        pass("VP-7745", "Marta Nowak", "marta.nowak@trialwatch.example", "basel", "2026-10-07", "requested"),
        pass("VP-7749", "Simon Aebi", "simon.aebi@alpnetz.example", "basel", "2026-10-07", "requested", "ZH 511 930"),
        pass("VP-7750", "Priyanka Rao", "priyanka.rao@alpnetz.example", "basel", "2026-10-07", "requested"),
        pass("VP-7726", "Jean-Marc Perrin", "jm.perrin@helvassur.example", "basel", "2026-10-07", "cancelled"),
        pass("VP-7752", "Corinne Aeschlimann", "c.aeschlimann@seeklinik.example", "zurich", "2026-10-07", "issued"),
        pass("VP-7760", "Reto Stalder", "reto.stalder@stalder-lifte.example", "basel", "2026-10-08", "requested", "BL 204 118"),
    ];
    return {
        listEvents({ site, date, page = 1 }) {
            const found = events.filter(e => e.site === site && e.start.slice(0, 10) === date);
            return { events: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        listVisitorPasses({ site, date }) {
            return { passes: passes.filter(p => p.site === site && p.validOn === date) };
        },
        getEmployee({ email }) {
            const found = employees.find(e => e.email === email.toLowerCase());
            if (!found) throw new Error("Employee not found: " + email);
            return { ...found };
        },
        findContact({ email }) {
            const found = contacts.find(c => c.email === email.toLowerCase());
            return { contact: found ? { ...found } : null };
        },
    };
}
