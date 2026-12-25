(now) => {
    const institutions = [
        ["ORG-01", "University of Graz", "Graz", "Austria", "ATU00000101", "international@uni-graz.example", true],
        ["ORG-14", "University of Ljubljana", "Ljubljana", "Slovenia", "SI00000214", "finance@uni-lj.example", false],
        ["ORG-17", "University of Zagreb", "Zagreb", "Croatia", "HR00000317", "accounts@unizg.example", false],
        ["ORG-22", "University of Padua", "Padua", "Italy", "IT00000422", "fatture@unipd.example", false],
        ["ORG-31", "University of Maribor", "Maribor", "Slovenia", null, "projects@um.example", false],
    ].map(([id, name, city, country, vatId, billingEmail, isOwn]) => ({ id, name, city, country, vatId, billingEmail, isOwn }));

    // name, institution, role, nights, withdrawn
    const participants = [
        ["Eva Pichler", "ORG-01", "lecturer", 6],
        ["Martin Kogler", "ORG-01", "lecturer", 3],
        ["Anna Strohmaier", "ORG-01", "student", 6],
        ["Felix Reiter", "ORG-01", "student", 6],
        ["Lena Hofbauer", "ORG-01", "student", 6],
        ["Jakob Winkler", "ORG-01", "student", 6],
        ["Sarah Edlinger", "ORG-01", "student", 0, true],
        ["Paul Gruber", "ORG-01", "student", 6],
        ["Miriam Lackner", "ORG-01", "student", 5],
        ["Tobias Krenn", "ORG-01", "student", 6],
        ["Clara Neuhold", "ORG-01", "student", 6],
        ["David Unger", "ORG-01", "student", 6],
        ["Hannah Schantl", "ORG-01", "student", 6],
        ["Mateja Kos", "ORG-14", "lecturer", 6],
        ["Luka Zajc", "ORG-14", "student", 6],
        ["Nika Potočnik", "ORG-14", "student", 6],
        ["Žan Hribar", "ORG-14", "student", 6],
        ["Eva Mlakar", "ORG-14", "student", 4],
        ["Tilen Bizjak", "ORG-14", "student", 6],
        ["Sara Oblak", "ORG-14", "student", 6],
        ["Jan Vidmar", "ORG-14", "student", 0, true],
        ["Ana Kastelic", "ORG-14", "student", 6],
        ["Matic Golob", "ORG-14", "student", 6],
        ["Paolo Zanon", "ORG-22", "lecturer", 2],
        ["Giulia Marangon", "ORG-22", "student", 6],
        ["Marco Bettin", "ORG-22", "student", 6],
        ["Chiara Lorenzi", "ORG-22", "student", 6],
        ["Alessio Furlan", "ORG-22", "student", 6],
        ["Francesca Tonello", "ORG-22", "student", 6],
        ["Davide Schiavon", "ORG-22", "student", 0],
        ["Elisa Pavan", "ORG-22", "student", 5],
        ["Nicolò Rossetto", "ORG-22", "student", 0, true],
    ].map(([name, institutionId, role, nights, withdrawn], i) => ({
        id: "PT-" + (5101 + i),
        name,
        institutionId,
        role,
        status: withdrawn ? "withdrawn" : "attended",
        nights,
    }));

    const bill = (id, supplier, category, description, issuedOn, net, vatRatePercent, gross, status = "paid") =>
        ({ id, supplier, category, description, issuedOn, net, vatRatePercent, gross, status });
    const bills = [
        bill("B-26-0711", "Ostello Miramar", "hostel", "Deposit, group 30 persons", "2026-06-02", 1500, 10, 1650),
        bill("B-26-0934", "Ostello Miramar", "hostel", "Final bill, group stay 30 Aug to 5 Sep", "2026-09-05", 3890, 10, 4279),
        bill("B-26-0951", "Ostello Miramar", "hostel", "Credit note, showers out of order on 2 Sep", "2026-09-09", -240, 10, -264),
        bill("B-26-0902", "Murtal Reisen", "coach", "Graz - Ljubljana - Trieste and back", "2026-08-31", 2150, 10, 2365),
        bill("B-26-0915", "Autolinee Carso", "coach", "Day trip Aquileia and Grado", "2026-09-02", 620, 10, 682, "void"),
        bill("B-26-0940", "Autolinee Carso", "coach", "Day trip Aquileia and Grado, corrected bill", "2026-09-07", 580, 10, 638),
        bill("B-26-0918", "Grotta Gigante", "excursion", "Guided tour, group rate", "2026-09-03", 312, 0, 312),
        bill("B-26-0921", "Trattoria da Nerina", "catering", "Closing dinner", "2026-09-04", 987.27, 10, 1086),
        bill("B-26-0889", "Copyshop Leonhard", "materials", "Course readers", "2026-08-25", 184.5, 20, 221.4),
    ];

    const projectId = "P-2026-118";
    const check = id => {
        if (id !== projectId) throw new Error("Project " + id + " not found");
    };
    const drafts = [];

    return {
        listInstitutions() {
            return { institutions };
        },
        listProjectParticipants(input) {
            check(input.projectId);
            return { participants };
        },
        listProjectBills(input) {
            check(input.projectId);
            return { bills };
        },
        createDraftInvoice({ institutionId, projectId: project, description, amount, dueDate }) {
            check(project);
            const target = institutions.find(o => o.id === institutionId);
            if (!target) throw new Error("Unknown institution " + institutionId);
            if (target.isOwn) throw new Error("Cannot invoice your own institution");
            if (!(amount > 0)) throw new Error("Amount must be positive");
            if (Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0001) throw new Error("Amount has more than two decimals");
            if (!description) throw new Error("Description is missing");
            if (!dueDate || dueDate.length !== 10) throw new Error("dueDate must be YYYY-MM-DD");
            drafts.push({ institutionId, amount, dueDate });
            return { invoiceId: "DR-" + (30440 + drafts.length), status: "draft" };
        },
    };
}
