(now) => {
    const mail = name => name.toLowerCase().replace(" ", ".") + "@northmoor.example";
    // name, job title, department, manager, answer to the September session ("-" = not invited)
    const staff = [
        ["Philippa Strand", "Chief Operating Officer", "Executive Office", null, "needsAction"],
        ["Karen Fairhurst", "Head of Patient Records", "Patient Records", "Philippa Strand", "accepted"],
        ["Dominic Bassey", "Outpatient Services Manager", "Outpatient Services", "Philippa Strand", "needsAction"],
        ["Sian Llewellyn", "Head of Finance", "Finance", "Philippa Strand", "accepted"],
        ["Rajesh Kulkarni", "Head of IT Services", "IT Services", "Philippa Strand", "accepted"],
        ["Eilidh Ogilvie", "Lead Community Nurse", "Community Nursing", "Philippa Strand", "tentative"],
        ["Stuart Nairn", "Data Protection Officer", "Information Governance", "Philippa Strand", "accepted"],
        ["Tessa Holroyd", "Learning Coordinator", "Learning and Development", "Philippa Strand", "-"],
        ["Joanne Tully", "Records Officer", "Patient Records", "Karen Fairhurst", "accepted"],
        ["Mark Ellwood", "Records Officer", "Patient Records", "Karen Fairhurst", "needsAction"],
        ["Bethan Rowe", "Clinical Coder", "Patient Records", "Karen Fairhurst", "accepted"],
        ["Samuel Osei", "Clinical Coder", "Patient Records", "Karen Fairhurst", "needsAction"],
        ["Lorna Pike", "Records Assistant", "Patient Records", "Karen Fairhurst", "declined"],
        ["Iain Muir", "Records Assistant", "Patient Records", "Karen Fairhurst", "accepted"],
        ["Chloe Garside", "Subject Access Officer", "Patient Records", "Karen Fairhurst", "needsAction"],
        ["Yasmin Haddad", "Booking Team Leader", "Outpatient Services", "Dominic Bassey", "accepted"],
        ["Peter Lomax", "Booking Clerk", "Outpatient Services", "Dominic Bassey", "accepted"],
        ["Grace Adeyemi", "Booking Clerk", "Outpatient Services", "Dominic Bassey", "needsAction"],
        ["Tomasz Wilk", "Receptionist", "Outpatient Services", "Dominic Bassey", "tentative"],
        ["Nicola Shore", "Receptionist", "Outpatient Services", "Dominic Bassey", "accepted"],
        ["Hugh Penrose", "Medical Secretary", "Outpatient Services", "Dominic Bassey", "accepted"],
        ["Fiona Cairns", "Medical Secretary", "Outpatient Services", "Dominic Bassey", "needsAction"],
        ["Alan Whitby", "Management Accountant", "Finance", "Sian Llewellyn", "accepted"],
        ["Deborah Kent", "Payroll Officer", "Finance", "Sian Llewellyn", "accepted"],
        ["Kieran Doyle", "Accounts Assistant", "Finance", "Sian Llewellyn", "tentative"],
        ["Meera Joshi", "Procurement Officer", "Finance", "Sian Llewellyn", "accepted"],
        ["Ruth Ansell", "Accounts Assistant", "Finance", "Sian Llewellyn", "declined"],
        ["Ben Hartnell", "Service Desk Analyst", "IT Services", "Rajesh Kulkarni", "needsAction"],
        ["Olu Fashola", "Systems Administrator", "IT Services", "Rajesh Kulkarni", "accepted"],
        ["Claire Munro", "Service Desk Lead", "IT Services", "Rajesh Kulkarni", "accepted"],
        ["Jamie Stott", "Service Desk Analyst", "IT Services", "Rajesh Kulkarni", "needsAction"],
        ["Victor Lindgren", "Network Engineer", "IT Services", "Rajesh Kulkarni", "accepted"],
        ["Amy Prentice", "Integration Developer", "IT Services", "Rajesh Kulkarni", "needsAction"],
        ["Moira Kemp", "Community Nurse", "Community Nursing", "Eilidh Ogilvie", "accepted"],
        ["Daniel Frith", "Community Nurse", "Community Nursing", "Eilidh Ogilvie", "accepted"],
        ["Patience Mensah", "Community Nurse", "Community Nursing", "Eilidh Ogilvie", "needsAction"],
        ["Lucy Arkwright", "Team Administrator", "Community Nursing", "Eilidh Ogilvie", "accepted"],
        ["Gordon Baird", "Community Nurse", "Community Nursing", "Eilidh Ogilvie", "declined"],
        ["Helen Sykes", "Health Visitor", "Community Nursing", "Eilidh Ogilvie", "accepted"],
        ["Zoe Whitcombe", "Health Visitor", "Community Nursing", "Eilidh Ogilvie", "accepted"],
        ["Craig Dunmore", "Community Nurse", "Community Nursing", "Eilidh Ogilvie", "-"],
        ["Paula Venn", "Receptionist", "Outpatient Services", "Dominic Bassey", "-"],
    ];
    const people = staff.map(([name, jobTitle, department, manager], i) => ({
        employeeNumber: "NM" + (20417 + i * 13),
        name,
        email: mail(name),
        jobTitle,
        department,
        phone: i % 6 === 4 ? null : "01632 960" + (110 + i * 7),
        managerEmail: manager === null ? null : mail(manager),
    }));

    const byEmail = (a, b) => (a.email < b.email ? -1 : a.email > b.email ? 1 : 0);
    const answered = (response, i) => response === "needsAction" ? null
        : "2026-09-0" + (2 + i % 7) + "T" + (i % 2 ? "09" : "13") + ":" + (10 + i) + ":00Z";
    const room = { email: "seminar-room-b@northmoor.example", name: "Seminar Room B", kind: "room", response: "accepted", respondedAt: "2026-09-01T10:02:00Z" };
    const september = staff
        .map(([name, , , , response], i) => ({ email: mail(name), name, kind: "person", response, respondedAt: answered(response, i) }))
        .filter(a => a.response !== "-")
        .concat([room])
        .sort(byEmail);
    const october = ["Craig Dunmore", "Paula Venn", "Lorna Pike", "Stuart Nairn"]
        .map((name, i) => ({
            email: mail(name), name, kind: "person",
            response: i === 3 ? "accepted" : "needsAction",
            respondedAt: i === 3 ? "2026-09-14T15:31:00Z" : null,
        }))
        .sort(byEmail);
    const manualHandling = ["Moira Kemp", "Daniel Frith", "Gordon Baird"]
        .map(name => ({ email: mail(name), name, kind: "person", response: "accepted", respondedAt: "2026-08-27T11:20:00Z" }))
        .sort(byEmail);

    const attendees = { "evt-5g81k": manualHandling, "evt-5h20c": september, "evt-5j77p": october };
    const event = (id, title, start, end, location, organizer) => ({
        id, title, start, end, location, organizerEmail: mail(organizer), attendeeCount: attendees[id].length, status: "confirmed",
    });
    const events = [
        event("evt-5g81k", "Manual handling: practical session", "2026-09-22T13:00:00+01:00", "2026-09-22T16:00:00+01:00", "Gym, Ward Block C", "Tessa Holroyd"),
        event("evt-5h20c", "Data protection refresher 2026", "2026-09-24T10:00:00+01:00", "2026-09-24T11:30:00+01:00", "Seminar Room B", "Stuart Nairn"),
        event("evt-5j77p", "Data protection refresher 2026 (second session)", "2026-10-08T14:00:00+01:00", "2026-10-08T15:30:00+01:00", null, "Stuart Nairn"),
    ];
    return {
        searchEvents({ text, from, to }) {
            return {
                events: events.filter(e =>
                    e.title.toLowerCase().indexOf(text.toLowerCase()) >= 0 &&
                    (!from || e.start.slice(0, 10) >= from) &&
                    (!to || e.start.slice(0, 10) <= to)),
            };
        },
        listAttendees({ eventId, page = 1 }) {
            const all = attendees[eventId];
            if (!all) throw new Error("Event not found: " + eventId);
            return { attendees: all.slice((page - 1) * 25, page * 25), nextPage: page * 25 < all.length ? page + 1 : null };
        },
        getPerson({ email }) {
            const found = people.find(p => p.email === email.toLowerCase());
            if (!found) throw new Error("No person with the address " + email);
            return { ...found };
        },
    };
}
