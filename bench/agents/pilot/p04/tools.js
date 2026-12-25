(now) => {
    const clients = [
        { id: "cl_01", name: "Harbour & Finch Ltd", contact: "Georgina Finch", email: "accounts@harbourfinch.example", country: "GB", vatNumber: "GB294817365", paymentDays: 30 },
        { id: "cl_02", name: "Penrose Dental Group", contact: "Dr Samuel Penrose", email: "office@penrosedental.example", country: "GB", vatNumber: null, paymentDays: 14 },
        { id: "cl_03", name: "Atelier Moreau SARL", contact: "Camille Moreau", email: "camille@ateliermoreau.example", country: "FR", vatNumber: "FR48512673904", paymentDays: 30 },
        { id: "cl_04", name: "Thistle Brewing Co.", contact: "Rory Campbell", email: "rory@thistlebrewing.example", country: "GB", vatNumber: "GB318204457", paymentDays: 30 },
        { id: "cl_05", name: "Skagen Boats ApS", contact: "Mette Holm", email: "faktura@skagenboats.example", country: "DK", vatNumber: "DK36718254", paymentDays: 21 },
        { id: "cl_06", name: "Marlow Primary School", contact: "Judith Appleby", email: "bursar@marlowprimary.example", country: "GB", vatNumber: null, paymentDays: 30 }
    ];

    const projects = [
        { id: "pr_100", name: "Studio admin", clientId: null, hourlyRate: null, status: "active" },
        { id: "pr_101", name: "Website redesign", clientId: "cl_01", hourlyRate: 95, status: "active" },
        { id: "pr_102", name: "Newsletter templates", clientId: "cl_01", hourlyRate: 80, status: "active" },
        { id: "pr_103", name: "Booking page", clientId: "cl_02", hourlyRate: 90, status: "active" },
        { id: "pr_104", name: "Autumn catalogue", clientId: "cl_03", hourlyRate: 85, status: "active" },
        { id: "pr_105", name: "Can labels", clientId: "cl_04", hourlyRate: 75, status: "active" },
        { id: "pr_106", name: "Trade fair stand", clientId: "cl_04", hourlyRate: 88, status: "active" },
        { id: "pr_107", name: "Brand guidelines", clientId: "cl_05", hourlyRate: 92, status: "active" },
        { id: "pr_108", name: "School prospectus", clientId: "cl_06", hourlyRate: 60, status: "finished" }
    ];

    // date, person, projectId, minutes, billable, note
    const entries = [
        ["2026-01-28", "Ben Ogden", "pr_108", 240, true, "Final corrections"],
        ["2026-01-30", "Esme Clarke", "pr_101", 300, true, "Wireframes for the shop pages"],
        ["2026-02-02", "Esme Clarke", "pr_101", 360, true, "Wireframes for the shop pages"],
        ["2026-02-02", "Aisha Rahman", "pr_104", 330, true, "Page plan"],
        ["2026-02-03", "Esme Clarke", "pr_101", 420, true, "Home page design"],
        ["2026-02-03", "Ben Ogden", "pr_103", 300, true, "Calendar for the booking page"],
        ["2026-02-04", "Ben Ogden", "pr_103", 345, true, "Calendar for the booking page"],
        ["2026-02-04", "Aisha Rahman", "pr_104", 360, true, "Layout pages 1 to 12"],
        ["2026-02-05", "Tom Whitlock", "pr_101", 240, true, "Icons"],
        ["2026-02-05", "Esme Clarke", "pr_105", 180, true, "First ideas, pale ale"],
        ["2026-02-06", "Aisha Rahman", "pr_102", 150, true, "Template for the monthly newsletter"],
        ["2026-02-06", "Tom Whitlock", "pr_105", 225, true, "Drawings, pale ale and stout"],
        ["2026-02-06", "Ben Ogden", "pr_100", 120, false, "Invoices and filing"],
        ["2026-02-09", "Esme Clarke", "pr_101", 390, true, "Product page design"],
        ["2026-02-09", "Aisha Rahman", "pr_104", 420, true, "Layout pages 13 to 28"],
        ["2026-02-10", "Tom Whitlock", "pr_101", 300, true, "Illustrations for the about page"],
        ["2026-02-10", "Ben Ogden", "pr_103", 240, true, "Confirmation messages"],
        ["2026-02-11", "Esme Clarke", "pr_101", 60, false, "Internal review"],
        ["2026-02-11", "Aisha Rahman", "pr_104", 390, true, "Layout pages 29 to 40"],
        ["2026-02-12", "Esme Clarke", "pr_101", 270, true, "Workshop with the client"],
        ["2026-02-12", "Aisha Rahman", "pr_104", 300, true, "Photo retouching"],
        ["2026-02-13", "Aisha Rahman", "pr_102", 210, true, "Template for offers"],
        ["2026-02-13", "Tom Whitlock", "pr_105", 315, true, "Second round after feedback"],
        ["2026-02-13", "Esme Clarke", "pr_100", 60, false, "Interview with an intern"],
        ["2026-02-16", "Aisha Rahman", "pr_103", 195, true, "Colours and type"],
        ["2026-02-16", "Tom Whitlock", "pr_106", 270, true, "Sketches of the stand"],
        ["2026-02-17", "Tom Whitlock", "pr_101", 330, true, "Illustrations for the about page"],
        ["2026-02-17", "Ben Ogden", "pr_103", 45, false, "Fixing our own mistake in the form"],
        ["2026-02-17", "Aisha Rahman", "pr_107", 240, true, "Logo rules"],
        ["2026-02-18", "Ben Ogden", "pr_103", 375, true, "Tests with two practices"],
        ["2026-02-18", "Tom Whitlock", "pr_106", 345, true, "Model of the stand"],
        ["2026-02-19", "Tom Whitlock", "pr_104", 285, true, "Cover illustration"],
        ["2026-02-19", "Esme Clarke", "pr_105", 90, false, "Pitch for the summer labels"],
        ["2026-02-20", "Aisha Rahman", "pr_102", 105, true, "Corrections"],
        ["2026-02-20", "Esme Clarke", "pr_105", 150, true, "Print files"],
        ["2026-02-23", "Aisha Rahman", "pr_104", 375, true, "Corrections from the client"],
        ["2026-02-23", "Tom Whitlock", "pr_106", 405, true, "Wall panels"],
        ["2026-02-24", "Esme Clarke", "pr_101", 210, true, "Changes after the workshop"],
        ["2026-02-24", "Aisha Rahman", "pr_107", 285, true, "Colours and type"],
        ["2026-02-25", "Ben Ogden", "pr_103", 270, true, "Handover"],
        ["2026-02-25", "Esme Clarke", "pr_107", 210, true, "Photo style"],
        ["2026-02-26", "Tom Whitlock", "pr_106", 360, true, "Site visit in Birmingham"],
        ["2026-02-27", "Aisha Rahman", "pr_107", 165, true, "Example pages"],
        ["2026-02-27", "Tom Whitlock", "pr_100", 90, false, "Tidying the archive"]
    ].map(([date, person, projectId, minutes, billable, note], i) => ({
        id: "te_" + (5001 + i), projectId, person, date, minutes, billable, note
    }));

    // date, projectId, person, description, amount, passOn
    const expenses = [
        ["2026-01-29", "pr_108", "Ben Ogden", "Proof print of the prospectus", 32, true],
        ["2026-02-04", "pr_101", "Esme Clarke", "Stock photos for the shop pages", 64, true],
        ["2026-02-10", "pr_100", "Ben Ogden", "Printer paper and toner", 71.3, false],
        ["2026-02-12", "pr_101", "Esme Clarke", "Taxi after the workshop", 18.4, false],
        ["2026-02-13", "pr_104", "Aisha Rahman", "Proof prints and courier to Lyon", 86.35, true],
        ["2026-02-18", "pr_101", "Tom Whitlock", "Font licence", 112.5, true],
        ["2026-02-19", "pr_103", "Ben Ogden", "Text messages for the tests", 15.9, true],
        ["2026-02-24", "pr_106", "Tom Whitlock", "Foam board for the model", 47.2, true],
        ["2026-02-26", "pr_106", "Tom Whitlock", "Train to Birmingham, site visit", 58.6, true],
        ["2026-02-26", "pr_106", "Tom Whitlock", "Lunch with the stand builder", 23.75, false]
    ].map(([date, projectId, person, description, amount, passOn], i) => ({
        id: "ex_" + (701 + i), projectId, person, date, description, amount, passOn
    }));

    const drafts = [];

    return {
        listClients() {
            return { clients: clients };
        },
        listProjects({ clientId }) {
            return { projects: projects.filter(p => !clientId || p.clientId === clientId) };
        },
        listTimeEntries({ from, to, projectId, page = 1 }) {
            const found = entries.filter(e => e.date >= from && e.date <= to && (!projectId || e.projectId === projectId));
            return {
                entries: found.slice((page - 1) * 25, page * 25),
                nextPage: page * 25 < found.length ? page + 1 : null
            };
        },
        listExpenses({ from, to }) {
            return { expenses: expenses.filter(e => e.date >= from && e.date <= to) };
        },
        createInvoiceDraft({ clientId, periodFrom, periodTo, lines, vatPercent }) {
            if (!clients.some(c => c.id === clientId)) throw new Error("Client not found: " + clientId);
            if (!lines || lines.length === 0) throw new Error("An invoice needs at least one line");
            if (vatPercent !== 0 && vatPercent !== 20) throw new Error("vatPercent must be 0 or 20");
            let netPence = 0;
            const savedLines = lines.map(line => {
                const pence = Math.round(line.amount * 100);
                netPence += pence;
                return { description: line.description, amount: pence / 100 };
            });
            const vatPence = Math.round(netPence * vatPercent / 100);
            const draft = {
                id: "inv_draft_" + (301 + drafts.length),
                clientId: clientId,
                status: "draft",
                periodFrom: periodFrom,
                periodTo: periodTo,
                lines: savedLines,
                vatPercent: vatPercent,
                net: netPence / 100,
                vat: vatPence / 100,
                total: (netPence + vatPence) / 100
            };
            drafts.push(draft);
            return draft;
        }
    };
}
