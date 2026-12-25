(now) => {
    const webinars = [
        { id: "web_7702", title: "Pump maintenance for facility managers", language: "de", startsAt: "2026-09-23T08:00:00Z", endsAt: "2026-09-23T09:00:00Z", status: "ended", registrations: 64 },
        { id: "web_7731", title: "Heat pump retrofits in apartment blocks", language: "en", startsAt: "2026-10-14T13:00:00Z", endsAt: "2026-10-14T14:00:00Z", status: "ended", registrations: 58 },
        { id: "web_7740", title: "Heat pump retrofits in apartment blocks", language: "pl", startsAt: "2026-10-21T08:00:00Z", endsAt: "2026-10-21T09:00:00Z", status: "planned", registrations: 23 },
        { id: "web_7755", title: "Reading a pump curve", language: "en", startsAt: "2026-11-05T14:00:00Z", endsAt: "2026-11-05T14:45:00Z", status: "planned", registrations: 11 },
    ];
    const users = [
        { id: "usr_11", name: "Miriam Vogt", email: "miriam.vogt@haldenpumps.example", team: "sales" },
        { id: "usr_14", name: "Lars Petersen", email: "lars.petersen@haldenpumps.example", team: "sales" },
        { id: "usr_19", name: "Aylin Demir", email: "aylin.demir@haldenpumps.example", team: "sales" },
        { id: "usr_23", name: "Tomasz Zielinski", email: "tomasz.zielinski@haldenpumps.example", team: "sales" },
        { id: "usr_31", name: "Greta Lund", email: "greta.lund@haldenpumps.example", team: "marketing" },
        { id: "usr_36", name: "Paul Reuter", email: "paul.reuter@haldenpumps.example", team: "service" },
    ];
    // name, email, company, role, stays as [minute joined, minute left], counted from 12:50 UTC
    const people = [
        ["Greta Lund", "greta.lund@haldenpumps.example", "Halden Pumps", "host", [[0, 74]]],
        ["Paul Reuter", "paul.reuter@haldenpumps.example", "Halden Pumps", "speaker", [[2, 73]]],
        ["Jonas Brandt", "j.brandt@wohnbau-lippe.example", "Wohnbau Lippe", "attendee", [[7, 71]]],
        ["Katarzyna Nowak", "K.Nowak@Baltic-Living.example", "Baltic Living", "attendee", [[8, 70]]],
        ["Henrik Dahl", "henrik.dahl@nordbo.example", "Nordbo Housing", "attendee", [[8, 26], [31, 52]]],
        ["Sabine Krüger", "sabine.krueger@swg-harburg.example", "SWG Harburg", "attendee", [[9, 70]]],
        ["Mehmet Aksoy", "m.aksoy@aksoy-haustechnik.example", "Aksoy Haustechnik", "attendee", [[9, 69]]],
        ["Claire Dubois", "claire.dubois@habitat-est.example", "Habitat Est", "attendee", [[9, 27]]],
        ["Peter van Dijk", "pvandijk@woonstede-noord.example", "Woonstede Noord", "attendee", [[9, 71]]],
        ["Anna Lindholm", "anna.lindholm@fjellheim.example", "Fjellheim Eiendom", "attendee", [[10, 70]]],
        ["Rolf Steiner", "steiner@steiner-planung.example", "Steiner Planung", "attendee", [[10, 24], [40, 51]]],
        ["Ewa Kaminska", "ewa.kaminska@termo-projekt.example", "Termo Projekt", "attendee", [[10, 68]]],
        ["Dieter Hoffmann", "d.hoffmann@gwg-kassel.example", "GWG Kassel", "attendee", [[10, 70]]],
        ["Laura Conti", "laura.conti@studio-conti.example", null, "attendee", [[11, 58]]],
        ["Sven Jacobsen", "sven.jacobsen@nordbo.example", "Nordbo Housing", "attendee", [[11, 70]]],
        ["Ines Weber", "ines.weber@stadtwerke-ahlen.example", "Stadtwerke Ahlen", "attendee", [[11, 21], [22, 38], [39, 70]]],
        ["Marek Wojcik", "marek.wojcik@baltic-living.example", "Baltic Living", "attendee", [[12, 33]]],
        ["Fatima El Amrani", "f.elamrani@woonstede-noord.example", "Woonstede Noord", "attendee", [[12, 71]]],
        ["Oliver Grant", "oliver.grant@grantmech.example", "Grant Mechanical", "attendee", [[12, 69]]],
        ["Birgit Sommer", "b.sommer@bauverein-ost.example", "Bauverein Ost", "attendee", [[13, 19]]],
        ["Tim Schulte", "tim.schulte@schulte-shk.example", "Schulte SHK", "attendee", [[13, 60]]],
        ["Nadia Rossi", "nadia.rossi@casa-verde.example", "Casa Verde", "attendee", [[14, 70]]],
        ["Jakub Lis", "jakub.lis@termo-projekt.example", "Termo Projekt", "attendee", [[15, 37]]],
        ["Hannah Meier", "hannah.meier@energieberatung-meier.example", "Energieberatung Meier", "attendee", [[16, 70]]],
        ["Erik Solberg", "erik.solberg@fjellheim.example", "Fjellheim Eiendom", "attendee", [[18, 40], [44, 70]]],
        ["Robert Falk", "robert.falk@swg-harburg.example", "SWG Harburg", "attendee", [[25, 70]]],
        ["Julia Pohl", "julia.pohl@pohl-architekten.example", "Pohl Architekten", "attendee", [[31, 70]]],
        ["Stefan Maurer", "s.maurer@gwg-kassel.example", "GWG Kassel", "attendee", [[45, 70]]],
        ["Agnes Holm", "agnes.holm@holm-vvs.example", "Holm VVS", "attendee", [[52, 71]]],
    ];
    // first name, last name, email, company, stage, owner, created
    const crm = [
        ["Jonas", "Brandt", "j.brandt@wohnbau-lippe.example", "Wohnbau Lippe", "opportunity", "usr_14", "2025-11-03"],
        ["Katarzyna", "Nowak", "k.nowak@baltic-living.example", "Baltic Living", "lead", "usr_23", "2026-02-17"],
        ["Henrik", "Dahl", "henrik.dahl@nordbo.example", "Nordbo Housing", "opportunity", "usr_19", "2025-06-24"],
        ["Sabine", "Krüger", "sabine.krueger@swg-harburg.example", "SWG Harburg", "customer", "usr_14", "2021-03-30"],
        ["Mehmet", "Aksoy", "m.aksoy@aksoy-haustechnik.example", "Aksoy Haustechnik", "lead", null, "2026-09-02"],
        ["Claire", "Dubois", "claire.dubois@habitat-est.example", "Habitat Est", "lead", "usr_19", "2026-05-12"],
        ["Peter", "van Dijk", "pvandijk@woonstede-noord.example", "Woonstede Noord", "customer", "usr_19", "2022-08-15"],
        ["Anna", "Lindholm", "anna.lindholm@fjellheim.example", "Fjellheim Eiendom", "lead", "usr_19", "2026-01-28"],
        ["Rolf", "Steiner", "steiner@steiner-planung.example", "Steiner Planung", "lead", "usr_14", "2024-10-09"],
        ["Ewa", "Kaminska", "ewa.kaminska@termo-projekt.example", "Termo Projekt", "customer", "usr_23", "2023-04-19"],
        ["Dieter", "Hoffmann", "d.hoffmann@gwg-kassel.example", "GWG Kassel", "customer", "usr_11", "2019-09-11"],
        ["Sven", "Jacobsen", "sven.jacobsen@nordbo.example", "Nordbo Housing", "opportunity", "usr_19", "2025-07-01"],
        ["Ines", "Weber", "ines.weber@stadtwerke-ahlen.example", "Stadtwerke Ahlen", "opportunity", "usr_11", "2025-12-10"],
        ["Marek", "Wojcik", "marek.wojcik@baltic-living.example", "Baltic Living", "lead", "usr_23", "2026-02-17"],
        ["Fatima", "El Amrani", "f.elamrani@woonstede-noord.example", "Woonstede Noord", "customer", "usr_19", "2024-01-22"],
        ["Oliver", "Grant", "oliver.grant@grantmech.example", "Grant Mechanical", "lead", "usr_14", "2026-06-08"],
        ["Tim", "Schulte", "tim.schulte@schulte-shk.example", "Schulte SHK", "customer", "usr_14", "2020-02-05"],
        ["Nadia", "Rossi", "nadia.rossi@casa-verde.example", "Casa Verde", "lead", null, "2026-10-01"],
        ["Jakub", "Lis", "jakub.lis@termo-projekt.example", "Termo Projekt", "customer", "usr_23", "2023-04-19"],
        ["Erik", "Solberg", "erik.solberg@fjellheim.example", "Fjellheim Eiendom", "lead", "usr_19", "2026-01-28"],
        ["Robert", "Falk", "robert.falk@swg-harburg.example", "SWG Harburg", "customer", "usr_14", "2021-03-30"],
        ["Stefan", "Maurer", "s.maurer@gwg-kassel.example", "GWG Kassel", "customer", "usr_11", "2022-05-17"],
        ["Dorota", "Wrona", "dorota.wrona@baltic-living.example", "Baltic Living", "lead", "usr_23", "2025-08-20"],
        ["Karl", "Behrens", "karl.behrens@bauverein-ost.example", "Bauverein Ost", "opportunity", "usr_11", "2025-03-14"],
    ];
    const contacts = crm.map((c, i) => ({
        id: "con_" + (30215 + i * 41),
        firstName: c[0],
        lastName: c[1],
        email: c[2],
        company: c[3],
        stage: c[4],
        ownerId: c[5],
        createdAt: c[6] + "T09:00:00Z",
    }));
    const two = n => (n < 10 ? "0" : "") + n;
    const at = (minute, second) => {
        const m = 12 * 60 + 50 + minute;
        return "2026-10-14T" + two(Math.floor(m / 60)) + ":" + two(m % 60) + ":" + two(second) + "Z";
    };
    const stays = [];
    people.forEach(([name, email, company, role, times], i) => {
        times.forEach(([from, to], k) => {
            const s = (i * 17 + k * 5) % 40;
            const extra = (i * 7 + k * 3) % 20;
            stays.push({ webinarId: "web_7731", name, email, company, role, joinedAt: at(from, s), leftAt: at(to, s + extra), durationSeconds: (to - from) * 60 + extra });
        });
    });
    stays.sort((a, b) => (a.joinedAt < b.joinedAt ? -1 : a.joinedAt > b.joinedAt ? 1 : 0));

    return {
        listWebinars({ from, to }) {
            return { webinars: webinars.filter(w => w.startsAt.slice(0, 10) >= from.slice(0, 10) && w.startsAt.slice(0, 10) <= to.slice(0, 10)) };
        },
        getAttendanceLog({ webinarId }) {
            const webinar = webinars.filter(w => w.id === webinarId)[0];
            if (!webinar) throw new Error("Unknown webinar: " + webinarId);
            if (webinar.status !== "ended") throw new Error("Webinar " + webinarId + " has not ended yet");
            if (webinarId !== "web_7731") throw new Error("The attendance log of " + webinarId + " was deleted after 14 days");
            return { stays };
        },
        findContacts({ emails }) {
            if (emails.length > 20) throw new Error("At most 20 email addresses per call");
            const wanted = emails.map(e => e.toLowerCase());
            return { contacts: contacts.filter(c => wanted.indexOf(c.email) >= 0) };
        },
        listUsers({ team }) {
            return { users: users.filter(u => !team || u.team === team) };
        },
    };
}
