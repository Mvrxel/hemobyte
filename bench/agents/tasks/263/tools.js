(now) => {
    const departments = [
        { id: "D10", name: "Directorate", costCenter: "KST 1000" },
        { id: "D20", name: "Collections", costCenter: "KST 2000" },
        { id: "D30", name: "Reader Services", costCenter: "KST 3000" },
        { id: "D40", name: "Digital Library", costCenter: "KST 4000" },
        { id: "D50", name: "Conservation", costCenter: "KST 5000" },
        { id: "D60", name: "Building and Security", costCenter: "KST 6000" },
        { id: "D70", name: "Press Office", costCenter: "KST 7000" },
    ];
    // name, job title, department, came, nights, registration
    const rows = [
        ["Elisabeth Hofstätter", "Director General", "D10", true, 1],
        ["Georg Pichler", "Deputy Director", "D10", true, 1],
        ["Ines Marković", "Executive Assistant", "D10", true, 2],
        ["Wolfgang Auer", "Head of Collections", "D20", true, 1],
        ["Theresa Lechner", "Curator of Manuscripts", "D20", true, 1],
        ["Dragan Petrović", "Curator of Maps", "D20", true, 1],
        ["Magdalena Eder", "Head of Acquisitions", "D20", true, 2],
        ["Florian Steiner", "Head of Cataloguing", "D20", true, 1],
        ["Judith Wallner", "Curator of Music", "D20", true, 0],
        ["Rainer Kofler", "Curator of Prints", "D20", false, 0],
        ["Sabine Moser", "Head of Reader Services", "D30", true, 1],
        ["Patrick Haas", "Reading Room Manager", "D30", true, 1],
        ["Nora Fuchs", "Loans Manager", "D30", true, 1],
        ["Bernd Schuster", "Information Desk Manager", "D30", true, 0],
        ["Katharina Wimmer", "Events and Education", "D30", false, 0, "cancelled"],
        ["Leon Gruber", "Head of Digital Library", "D40", true, 1],
        ["Aylin Demir", "Digitisation Manager", "D40", true, 1],
        ["Stefan Reiter", "Systems Manager", "D40", true, 2],
        ["Carina Lang", "Web Editor in Chief", "D40", true, 1],
        ["Michael Brunner", "Data Manager", "D40", true, 0],
        ["Helga Zauner", "Head of Conservation", "D50", true, 1],
        ["Tobias Egger", "Paper Conservator", "D50", true, 1],
        ["Franz Leitner", "Head of Building Services", "D60", true, 0],
        ["Milica Jovanović", "Head of Security", "D60", true, 1],
    ];
    const employees = rows.map(([name, jobTitle, departmentId], i) => ({ id: "MA-" + (3104 + i * 17), name, jobTitle, departmentId }));
    employees.push({ id: "MA-2977", name: "Roland Seidl", jobTitle: "Press Officer", departmentId: "D70" });
    const retreat = rows.map(([name, , , came, nights, registration = "registered"], i) => ({
        name,
        employeeId: employees[i].id,
        role: "participant",
        registration,
        checkedInAt: came ? "2026-09-17T0" + (i % 3 === 0 ? 8 : 9) + ":" + (10 + i) + ":00+02:00" : null,
        nights,
    }));
    retreat.splice(3, 0, {
        name: "Dr. Verena Thalhammer", employeeId: null, role: "facilitator", registration: "registered",
        checkedInAt: "2026-09-17T07:55:00+02:00", nights: 2,
    });
    const short = names => names.map(name => {
        const e = employees.find(x => x.name === name);
        return { name, employeeId: e.id, role: "participant", registration: "registered", checkedInAt: null, nights: 0 };
    });
    const participants = {
        "EV-4410": short(["Elisabeth Hofstätter", "Georg Pichler", "Ines Marković"]),
        "EV-4478": retreat,
        "EV-4502": short(["Roland Seidl", "Carina Lang"]),
        "EV-4533": short(["Elisabeth Hofstätter", "Wolfgang Auer", "Sabine Moser", "Leon Gruber", "Helga Zauner", "Franz Leitner"]),
    };
    const events = [
        { id: "EV-4410", title: "Leadership retreat: preparation", startDate: "2026-08-26", endDate: "2026-08-26", location: "Room 312" },
        { id: "EV-4478", title: "Leadership retreat 2026", startDate: "2026-09-17", endDate: "2026-09-18", location: "Hotel Donaublick, Krems" },
        { id: "EV-4502", title: "Autumn programme: press conference", startDate: "2026-09-22", endDate: "2026-09-22", location: "Main hall" },
        { id: "EV-4533", title: "Leadership retreat: follow-up", startDate: "2026-10-08", endDate: "2026-10-08", location: "Room 312" },
    ];
    const line = (description, category, quantity, unitPriceGross, amountGross, vatRate) =>
        ({ description, category, quantity, unitPriceGross, amountGross, vatRate });
    const invoices = [
        {
            number: "RE-2026-1187", supplier: "Hotel Donaublick Betriebs GmbH", invoiceDate: "2026-09-25", dueDate: "2026-10-25",
            subject: "Leadership retreat, 17 to 18 September 2026", currency: "EUR",
            lines: [
                line("Conference package, 17 September", "conference", 23, 69, 1587, 10),
                line("Conference package, 18 September", "conference", 23, 69, 1587, 10),
                line("Three-course dinner, 17 September", "catering", 23, 41, 943, 10),
                line("Second projector and pinboards", "other", 1, 140, 140, 20),
                line("Single room with breakfast", "accommodation", 23, 94, 2162, 10),
                line("City tax", "accommodation", 23, 2.5, 57.5, 0),
            ],
            totalGross: 6476.5, status: "received",
        },
        {
            number: "RE-2026-1152", supplier: "Hotel Donaublick Betriebs GmbH", invoiceDate: "2026-06-30", dueDate: "2026-07-30",
            subject: "Dinner for the friends' association, 25 June 2026", currency: "EUR",
            lines: [line("Buffet", "catering", 40, 38, 1520, 10)],
            totalGross: 1520, status: "paid",
        },
    ];
    return {
        getInvoice({ number }) {
            const found = invoices.find(i => i.number === number);
            if (!found) throw new Error("Invoice not found: " + number);
            return found;
        },
        searchEvents({ text, from, to }) {
            return {
                events: events.filter(e =>
                    e.title.toLowerCase().indexOf(text.toLowerCase()) >= 0 &&
                    (!from || e.startDate >= from) &&
                    (!to || e.startDate <= to)),
            };
        },
        listParticipants({ eventId }) {
            const found = participants[eventId];
            if (!found) throw new Error("Event not found: " + eventId);
            return { participants: found };
        },
        getEmployees({ ids }) {
            if (ids.length > 20) throw new Error("At most 20 ids per call");
            return {
                employees: ids.map(id => {
                    const found = employees.find(e => e.id === id);
                    if (!found) throw new Error("Employee not found: " + id);
                    return found;
                }),
            };
        },
        listDepartments() {
            return { departments };
        },
    };
}
