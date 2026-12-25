(now) => {
    const us = (signedOn) => ({ name: "Clara Wedderburn", jobTitle: "Owner", side: "us", signedOn });
    const them = (name, jobTitle, signedOn) => ({ name, jobTitle, side: "them", signedOn });
    const contracts = [
        { id: "ct_2417", title: "Showroom loan of six chairs", counterparty: "Halvorsen Interiors", kind: "loan", status: "draft", startsOn: null, endsOn: null, signatories: [us("2026-09-29"), them("Ingrid Moe", "Purchasing Manager", null)], fileName: "halvorsen-chair-loan-draft2.pdf", pages: 3, notes: "Waiting for their list of showroom dates." },
        { id: "ct_2388", title: "Delivery and assembly 2026", counterparty: "Tidewell Removals", kind: "service", status: "active", startsOn: "2026-07-01", endsOn: "2027-06-30", signatories: [us("2026-06-22"), them("Sam Tidewell", "Director", "2026-06-24")], fileName: "tidewell-delivery-2026.pdf", pages: 6, notes: null },
        { id: "ct_2360", title: "Non-disclosure agreement, folding table", counterparty: "Marlowe & Finch Design", kind: "nda", status: "active", startsOn: "2026-04-20", endsOn: "2029-04-19", signatories: [us("2026-04-17"), them("Adaeze Finch", "Partner", "2026-04-20")], fileName: "nda-marlowe-finch.pdf", pages: 4, notes: null },
        { id: "ct_2325", title: "Employment contract", counterparty: "Joel Harkness", kind: "employment", status: "active", startsOn: "2026-02-02", endsOn: null, signatories: [us("2026-01-15"), them("Joel Harkness", null, "2026-01-16")], fileName: "harkness-employment.pdf", pages: 8, notes: "Trial period ended 2026-05-01." },
        { id: "ct_2302", title: "Supply agreement, dining range", counterparty: "Halvorsen Interiors", kind: "supply", status: "active", startsOn: "2025-09-01", endsOn: "2027-08-31", signatories: [us("2025-08-18"), them("Per Halvorsen", "Managing Director", "2025-08-21")], fileName: "halvorsen-supply-dining.pdf", pages: 14, notes: "Prices fixed until 2026-12-31." },
        { id: "ct_2291", title: "Mutual non-disclosure agreement", counterparty: "Halvorsen Interiors", kind: "nda", status: "active", startsOn: "2025-05-12", endsOn: "2028-05-11", signatories: [us("2025-05-06"), them("Ingrid Moe", "Purchasing Manager", "2025-05-09")], fileName: "nda-halvorsen-2025.pdf", pages: 5, notes: null },
        { id: "ct_2256", title: "Timber supply, oak and ash", counterparty: "Greywater Sawmill", kind: "supply", status: "active", startsOn: "2025-01-01", endsOn: "2026-12-31", signatories: [us("2024-12-10"), them("Ruth Penhale", "Sales", "2024-12-12")], fileName: "greywater-timber-2025.pdf", pages: 9, notes: null },
        { id: "ct_2214", title: "Non-disclosure agreement", counterparty: "Lumen Hotels Group", kind: "nda", status: "terminated", startsOn: "2024-08-05", endsOn: "2025-02-28", signatories: [us("2024-08-01"), them("Bastian Roth", "Head of Procurement", "2024-08-05")], fileName: "nda-lumen.pdf", pages: 4, notes: "Hotel project was called off." },
        { id: "ct_2178", title: "Lacquer and oils, yearly order", counterparty: "Brightcoat Finishes", kind: "supply", status: "expired", startsOn: "2024-01-01", endsOn: "2024-12-31", signatories: [us("2023-12-14"), them("Moira Tan", "Account Manager", "2023-12-18")], fileName: "brightcoat-2024.pdf", pages: 5, notes: null },
        { id: "ct_2105", title: "Workshop lease, unit 4", counterparty: "Canal Yard Estates", kind: "lease", status: "active", startsOn: "2023-03-01", endsOn: "2033-02-28", signatories: [us("2023-02-09"), them("Dominic Sayle", "Estate Manager", "2023-02-13")], fileName: "canal-yard-unit4.pdf", pages: 31, notes: "Break option after five years." },
        { id: "ct_1987", title: "Mutual non-disclosure agreement", counterparty: "Halvorsen Interiors", kind: "nda", status: "expired", startsOn: "2021-10-04", endsOn: "2024-10-03", signatories: [us("2021-09-30"), them("Per Halvorsen", "Managing Director", "2021-10-04")], fileName: "nda-halvorsen-2021.pdf", pages: 4, notes: null },
        { id: "ct_1940", title: "Photography for catalogue", counterparty: "Noor Haddad", kind: "service", status: "expired", startsOn: "2021-05-10", endsOn: "2021-07-31", signatories: [us("2021-05-03"), them("Noor Haddad", null, "2021-05-04")], fileName: "haddad-catalogue.pdf", pages: 2, notes: null },
    ];
    return {
        searchContracts({ text, kind }) {
            const words = String(text || "").toLowerCase().split(" ").filter(w => w);
            if (!words.length) throw new Error("Search text is empty");
            const results = contracts
                .filter(c => !kind || c.kind === kind)
                .filter(c => words.every(w => (c.title + " " + c.counterparty).toLowerCase().includes(w)))
                .map(({ id, title, counterparty, kind, status, startsOn, endsOn }) => ({ id, title, counterparty, kind, status, startsOn, endsOn }));
            const dated = results.filter(c => c.startsOn).sort((a, b) => (a.startsOn < b.startsOn ? 1 : -1));
            return { results: [...results.filter(c => !c.startsOn), ...dated].slice(0, 25) };
        },
        getContract({ id }) {
            const found = contracts.find(c => c.id === id);
            if (!found) throw new Error("No contract with id " + id);
            return found;
        },
    };
}
