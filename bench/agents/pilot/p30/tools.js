(now) => {
    const cards = [
        { id: "LC-20418", holder: "Hannah Whitfield", kind: "adult", validUntil: "2027-02-28", feesDue: 0 },
        { id: "LC-20419", holder: "Tom Whitfield", kind: "adult", validUntil: "2026-11-30", feesDue: 1.2 },
        { id: "LC-33102", holder: "Ella Whitfield", kind: "child", validUntil: "2027-08-31", feesDue: 0 },
        { id: "LC-33103", holder: "Oscar Whitfield", kind: "child", validUntil: "2027-08-31", feesDue: 0 },
    ];
    // id, card, title, author, medium, borrowed, due, renewals, reserved by another reader
    const rows = [
        ["LN-880114", "LC-20418", "Ottolenghi Simple", "Yotam Ottolenghi", "book", "2026-06-03", "2026-07-22", 1, false],
        ["LN-881207", "LC-20418", "The Thursday Murder Club", "Richard Osman", "book", "2026-06-16", "2026-07-14", 0, false],
        ["LN-881208", "LC-20418", "Small Things Like These", "Claire Keegan", "book", "2026-06-16", "2026-07-14", 0, true],
        ["LN-882960", "LC-20418", "Brittany & Normandy Travel Guide", null, "book", "2026-07-02", "2026-07-30", 0, false],
        ["LN-879035", "LC-20419", "Project Hail Mary", "Andy Weir", "audiobook", "2026-05-20", "2026-07-09", 1, false],
        ["LN-883118", "LC-20419", "Bike Repair at Home", "Martin Coles", "book", "2026-07-04", "2026-08-01", 0, false],
        ["LN-877420", "LC-33102", "Harry Potter and the Goblet of Fire", "J. K. Rowling", "book", "2026-05-02", "2026-07-17", 2, false],
        ["LN-881530", "LC-33102", "Murder Most Unladylike", "Robin Stevens", "book", "2026-06-19", "2026-07-17", 0, false],
        ["LN-881531", "LC-33102", "Skandar and the Unicorn Thief", "A. F. Steadman", "book", "2026-06-19", "2026-07-17", 0, true],
        ["LN-881532", "LC-33102", "The Explorer", "Katherine Rundell", "book", "2026-06-19", "2026-07-17", 0, false],
        ["LN-881533", "LC-33102", "Wonder", "R. J. Palacio", "book", "2026-06-19", "2026-07-17", 0, false],
        ["LN-881534", "LC-33102", "Paddington 2", null, "dvd", "2026-06-19", "2026-07-17", 0, false],
        ["LN-882316", "LC-33102", "How to Draw Animals", null, "book", "2026-06-26", "2026-07-24", 0, false],
        ["LN-882317", "LC-33102", "Catan Junior", null, "game", "2026-06-26", "2026-07-24", 0, false],
        ["LN-882318", "LC-33102", "The Wild Robot", "Peter Brown", "book", "2026-06-26", "2026-07-24", 0, false],
        ["LN-883402", "LC-33102", "Dog Man: Fetch-22", "Dav Pilkey", "book", "2026-07-07", "2026-08-04", 0, false],
        ["LN-883403", "LC-33102", "Amulet: The Stonekeeper", "Kazu Kibuishi", "book", "2026-07-07", "2026-08-04", 0, false],
        ["LN-883404", "LC-33102", "Guinness World Records 2026", null, "book", "2026-07-07", "2026-08-04", 0, false],
        ["LN-883405", "LC-33102", "Rooftoppers", "Katherine Rundell", "book", "2026-07-07", "2026-08-04", 0, false],
        ["LN-877431", "LC-33103", "The Tiger Who Came to Tea", "Judith Kerr", "book", "2026-05-02", "2026-07-17", 2, false],
        ["LN-879210", "LC-33103", "The Gruffalo", "Julia Donaldson", "book", "2026-05-22", "2026-07-17", 1, false],
        ["LN-881540", "LC-33103", "Room on the Broom", "Julia Donaldson", "book", "2026-06-19", "2026-07-17", 0, false],
        ["LN-882325", "LC-33103", "Dear Zoo", "Rod Campbell", "book", "2026-06-26", "2026-07-24", 0, false],
        ["LN-882326", "LC-33103", "Bluey: The Beach", null, "book", "2026-06-26", "2026-07-24", 0, false],
        ["LN-883410", "LC-33103", "My First Atlas", null, "book", "2026-07-07", "2026-08-04", 0, false],
        ["LN-883411", "LC-33103", "Songs for the Car", null, "audiobook", "2026-07-07", "2026-08-04", 0, false],
    ];
    const reserved = rows.filter(r => r[8]).map(r => r[0]);
    const loans = rows.map(([id, cardId, title, author, medium, borrowedOn, dueOn, renewals]) => ({
        id, cardId, title, author, medium, borrowedOn, dueOn, renewals, branch: "Millbrook Library",
    }));
    let renewCalls = 0;
    return {
        listCards() {
            return { cards: cards.map(c => ({ ...c })) };
        },
        listLoans({ cardId, page = 1 }) {
            if (!cards.some(c => c.id === cardId)) throw new Error("Card not found");
            const found = loans.filter(l => l.cardId === cardId);
            return { loans: found.slice((page - 1) * 10, page * 10).map(l => ({ ...l })), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        renewLoan({ loanId }) {
            renewCalls += 1;
            if (renewCalls === 4 || renewCalls === 11) throw new Error("Service temporarily unavailable");
            const loan = loans.find(l => l.id === loanId);
            if (!loan) throw new Error("Loan not found");
            if (reserved.includes(loanId)) throw new Error("Cannot be renewed: reserved by another reader");
            if (loan.renewals >= 2) throw new Error("Cannot be renewed: renewal limit reached");
            loan.renewals += 1;
            loan.dueOn = "2026-08-07";
            return { ...loan };
        },
    };
}
