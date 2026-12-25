(now) => {
    // first name, last name, email, organization, job title, registered, status, checked in
    const rows = [
        ["Danielle", "Fraser", "danielle.fraser@prairiegrain.example", "Prairie Grain Cooperative", "HR Manager", "2026-02-09T15:12:00Z", "registered", "2026-03-05T22:41:00Z"],
        ["Hassan", "Rahimi", "hrahimi@redriverhealth.example", "Red River Health Region", "Learning Coordinator", "2026-02-09T16:40:00Z", "registered", "2026-03-05T22:47:00Z"],
        ["Colette", "Bouchard", "Colette.Bouchard@stboniface-insurance.example", "St. Boniface Insurance", "Director, People", "2026-02-10T14:03:00Z", "registered", "2026-03-05T22:39:00Z"],
        ["Wayne", "Kostiuk", "wkostiuk@northernrail.example", "Northern Rail Services", "Training Lead", "2026-02-10T18:22:00Z", "registered", null],
        ["Amrit", "Dhaliwal", "amrit@dhaliwaltrucking.example", "Dhaliwal Trucking", "Owner", "2026-02-11T02:51:00Z", "registered", "2026-03-05T23:05:00Z"],
        ["Joyce", "Nakamura", "joyce.nakamura@manitobacredit.example", "Manitoba Credit Union", "VP Operations", "2026-02-11T17:35:00Z", "registered", "2026-03-05T22:52:00Z"],
        ["Peter", "Olafson", "peter.olafson@interlakehydro.example", "Interlake Hydro", "Apprenticeship Manager", "2026-02-12T13:30:00Z", "registered", "2026-03-05T22:44:00Z"],
        ["Marisol", "Vega", "mvega@assiniboinefoods.example", "Assiniboine Foods", "Plant Manager", "2026-02-12T19:08:00Z", "cancelled", null],
        ["Grace", "Sinclair", "gsinclair@city-selkirk.example", "City of Selkirk", "Human Resources", "2026-02-13T15:47:00Z", "registered", "2026-03-05T22:58:00Z"],
        ["Olivier", "Tremblay", "olivier.tremblay@boreal-air.example", "Boreal Air", "Head of Maintenance", "2026-02-13T20:19:00Z", "registered", "2026-03-05T23:10:00Z"],
        ["Tanya", "Wiebe", "tanya.wiebe@pembinahomes.example", "Pembina Homes", "Office Manager", "2026-02-16T14:26:00Z", "registered", null],
        ["Curtis", "Beardy", "cbeardy@lakewinnipegfisheries.example", "Lake Winnipeg Fisheries", "Operations Manager", "2026-02-17T16:02:00Z", "registered", "2026-03-05T22:49:00Z"],
        ["Danielle", "Fraser", "danielle.fraser@prairiegrain.example", "Prairie Grain Cooperative", "HR Manager", "2026-02-18T15:20:00Z", "cancelled", null],
        ["Emeka", "Obi", "EObi@fortgarryengineering.example", "Fort Garry Engineering", "Partner", "2026-02-18T18:44:00Z", "registered", "2026-03-05T22:55:00Z"],
        ["Ruth", "Penner", "ruth.penner@steinbachfurniture.example", "Steinbach Furniture", "Controller", "2026-02-19T13:15:00Z", "registered", "2026-03-05T22:37:00Z"],
        ["Shauna", "McKay", "shauna.mckay@redriverhealth.example", "Red River Health Region", "Nurse Educator", "2026-02-19T21:09:00Z", "registered", "2026-03-05T22:47:00Z"],
        ["Viktor", "Lysenko", "v.lysenko@gimliboats.example", "Gimli Boats", null, "2026-02-20T17:58:00Z", "registered", "2026-03-05T23:21:00Z"],
        ["Heather", "Sigurdson", "heather.sigurdson@interlakehydro.example", "Interlake Hydro", "Recruiter", "2026-02-23T15:33:00Z", "registered", null],
        ["Farid", "Haddad", "farid.haddad@portagepharmacy.example", "Portage Pharmacy Group", "Regional Manager", "2026-02-24T14:12:00Z", "registered", "2026-03-05T22:43:00Z"],
        ["Nicole", "Desjarlais", "nicole.d@metisbusinesscentre.example", "Métis Business Centre", "Program Officer", "2026-02-25T19:27:00Z", "registered", "2026-03-05T22:50:00Z"],
        ["Gordon", "Tait", "gtait@brandonsteel.example", "Brandon Steel", "Safety Manager", "2026-02-26T16:16:00Z", "registered", "2026-03-05T23:02:00Z"],
        ["Leah", "Friesen", "leah.friesen@manitobacredit.example", "Manitoba Credit Union", "Branch Manager", "2026-02-27T14:55:00Z", "registered", null],
        ["Samuel", "Adeyemi", "samuel.adeyemi@boreal-air.example", "Boreal Air", "Quality Lead", "2026-03-02T18:01:00Z", "registered", "2026-03-05T23:10:00Z"],
        ["Bev", "Harrison", "bev.harrison@city-selkirk.example", "City of Selkirk", "Councillor", "2026-03-04T15:38:00Z", "registered", "2026-03-05T22:59:00Z"],
    ];
    const registrations = rows.map((r, i) => ({
        id: "REG-" + (70411 + i), firstName: r[0], lastName: r[1], email: r[2], organization: r[3], jobTitle: r[4], registeredAt: r[5], status: r[6], checkedInAt: r[7],
    }));
    const contact = (id, fullName, email, organizationName, phone, createdAt, otherEmails = []) =>
        ({ id, fullName, email, otherEmails, organizationName, phone, createdAt });
    const contacts = [
        contact("CON-10233", "Danielle Fraser", "danielle.fraser@prairiegrain.example", "Prairie Grain Cooperative", "204-555-0114", "2023-05-11"),
        contact("CON-10310", "Hassan Rahimi", "hrahimi@redriverhealth.example", "Red River Health Region", "204-555-0127", "2023-09-02"),
        contact("CON-10318", "Colette Bouchard", "colette.bouchard@stboniface-insurance.example", "St. Boniface Insurance", "204-555-0139", "2023-09-20"),
        contact("CON-10402", "Wayne Kostiuk", "wkostiuk@northernrail.example", "Northern Rail Services", null, "2024-01-15"),
        contact("CON-10466", "Joyce Nakamura", "joyce.nakamura@manitobacredit.example", "Manitoba Credit Union", "204-555-0151", "2024-03-07"),
        contact("CON-10467", "Leah Friesen", "leah.friesen@manitobacredit.example", "Manitoba Credit Union", "204-555-0152", "2024-03-07"),
        contact("CON-10519", "Peter Olafson", "polafson@interlakehydro.example", "Interlake Hydro", "204-555-0166", "2024-06-24", ["peter.olafson@interlakehydro.example"]),
        contact("CON-10588", "Marisol Vega", "mvega@assiniboinefoods.example", "Assiniboine Foods", "204-555-0170", "2024-10-01"),
        contact("CON-10604", "Olivier Tremblay", "olivier.tremblay@boreal-air.example", "Boreal Air", "204-555-0178", "2024-11-12"),
        contact("CON-10671", "Emeka Obi", "eobi@fortgarryengineering.example", "Fort Garry Engineering", "204-555-0183", "2025-02-18"),
        contact("CON-10702", "Ruth Penner", "ruth.penner@steinbachfurniture.example", "Steinbach Furniture", null, "2025-04-03"),
        contact("CON-10755", "Farid Haddad", "farid.haddad@portagepharmacy.example", "Portage Pharmacy Group", "204-555-0191", "2025-08-27"),
        contact("CON-10790", "Grace Sinclair", "gsinclair@city-selkirk.example", "City of Selkirk", "204-555-0196", "2025-10-30"),
        contact("CON-10812", "Gordon Tait", "gordon.tait@brandonsteel.example", "Brandon Steel", "204-555-0199", "2025-12-04", ["gtait@brandonsteel.example"]),
        contact("CON-10820", "Irene Sawchuk", "irene.sawchuk@northernrail.example", "Northern Rail Services", null, "2026-01-19"),
    ];
    return {
        getEventRegistrations({ eventNumber }) {
            if (String(eventNumber).toUpperCase().trim() !== "E-1174") throw new Error("Event not found: " + eventNumber);
            return { eventNumber: "E-1174", title: "Employer Evening 2026", date: "2026-03-05", registrations: registrations.map(r => ({ ...r })) };
        },
        findContactsByEmail({ emails }) {
            if (emails.length > 50) throw new Error("Too many addresses, the limit is 50");
            const wanted = emails.map(e => e.toLowerCase().trim());
            return {
                contacts: contacts
                    .filter(c => wanted.includes(c.email) || c.otherEmails.some(e => wanted.includes(e)))
                    .map(c => ({ ...c, otherEmails: c.otherEmails.slice() })),
            };
        },
    };
}
