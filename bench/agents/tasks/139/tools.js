(now) => {
    const two = (n) => (n < 10 ? "0" : "") + n;
    // Supplier: id, name, and how its invoice numbers look for a running number n.
    const suppliers = [
        ["S-2004", "Algonquin Fleet Leasing", n => "AFL-" + (70100 + n)],
        ["S-2011", "Bytown Courier", n => "BC" + (556000 + n * 3)],
        ["S-2015", "Capital Janitorial Group", n => "2026-" + (1000 + n)],
        ["S-2019", "Carleton Engineering Partners", n => "CE-" + (5600 + n)],
        ["S-2027", "Deep River Laboratories", n => "DRL/" + (3300 + n) + "/26"],
        ["S-2033", "Eastview Security Services", n => "" + (904400 + n * 7)],
        ["S-2040", "Gatineau Print & Bind", n => "GPB " + (8100 + n)],
        ["S-2046", "Grand River Office Interiors", n => "GR-" + (10500 + n)],
        ["S-2052", "Kanata Software House", n => "KSH-26-" + (300 + n)],
        ["S-2058", "Lakehead Environmental Consulting", n => "2026-0" + (100 + n)],
        ["S-2061", "Limestone Catering", n => "LC" + (4400 + n)],
        ["S-2067", "Maple Ridge Furniture", n => "MR-" + (62000 + n * 2)],
        ["S-2073", "Northern Signal Telecom", n => "NST-" + (88200 + n)],
        ["S-2080", "Ottawa Valley Paving", n => "OVP-" + (2300 + n)],
        ["S-2088", "Rideau Translation Bureau", n => "RTB-" + (700 + n)],
        ["S-2091", "Tremblay Traduction inc.", n => "00" + (4500 + n)],
        ["S-2097", "Upper Canada Archives Supply", n => "UC " + (19000 + n)],
    ];
    const branches = ["Corporate Services", "Lands and Forests", "Public Health", "Information Technology", "Heritage"];
    const clerks = ["d.fournier", "a.sandhu", "m.leblanc", "p.oyelaran"];
    const rows = [];
    const pay = (supplierId, supplierName, supplierInvoiceNumber, amount, method, paidOn, status, branch, enteredBy) => {
        rows.push({ supplierId, supplierName, supplierInvoiceNumber, amount, method, paidOn, status, branch, enteredBy });
    };

    const monthDays = [31, 28, 31, 15];
    for (let i = 0; i < 226; i++) {
        let day = 2 + (i * 103 - (i * 103) % 226) / 226;
        let m = 0;
        while (day > monthDays[m]) {
            day -= monthDays[m];
            m++;
        }
        const s = suppliers[(i * 5 + (i % 3)) % 17];
        const cents = 14250 + (i * i * 6311 + i * 88117) % 2160700;
        pay(s[0], s[1], s[2](i), cents / 100, i % 13 === 6 ? "cheque" : "eft", "2026-" + two(m + 1) + "-" + two(day), m === 3 && day > 11 ? "issued" : "cleared", branches[i % 5], clerks[(i * 3 + 1) % 4]);
    }

    pay("S-2046", "Grand River Office Interiors", "GR-10482", 7912.26, "cheque", "2026-01-14", "cleared", "Heritage", "d.fournier");
    pay("S-2046", "Grand River Office Interiors", "GR10482", 7912.26, "eft", "2026-02-05", "cleared", "Heritage", "p.oyelaran");
    pay("S-2058", "Lakehead Environmental Consulting", "2026-0031", 24860, "eft", "2026-02-10", "cleared", "Lands and Forests", "a.sandhu");
    pay("S-2058", "Lakehead Environmental Consulting", "2026 0031", 24860, "eft", "2026-02-24", "cleared", "Lands and Forests", "m.leblanc");
    pay("S-2091", "Tremblay Traduction inc.", "004471", 1638.5, "eft", "2026-01-22", "cleared", "Public Health", "m.leblanc");
    pay("S-2091", "Tremblay Traduction inc.", "4471", 1638.5, "eft", "2026-03-03", "cleared", "Public Health", "d.fournier");
    pay("S-2073", "Northern Signal Telecom", "NST-88127", 3305.25, "eft", "2026-03-10", "cleared", "Information Technology", "a.sandhu");
    pay("S-2073", "Northern Signal Telecom", "NST-88127", 3305.25, "eft", "2026-03-12", "cleared", "Information Technology", "a.sandhu");

    pay("S-2080", "Ottawa Valley Paving", "OVP-2291", 41130, "eft", "2026-02-17", "returned", "Lands and Forests", "p.oyelaran");
    pay("S-2080", "Ottawa Valley Paving", "OVP-2291", 41130, "eft", "2026-02-26", "cleared", "Lands and Forests", "p.oyelaran");
    pay("S-2067", "Maple Ridge Furniture", "MR-61877", 2486, "cheque", "2026-01-29", "voided", "Corporate Services", "d.fournier");
    pay("S-2067", "Maple Ridge Furniture", "MR-61877", 2486, "eft", "2026-02-02", "cleared", "Corporate Services", "d.fournier");
    pay("S-2019", "Carleton Engineering Partners", "CE-5520", 12000, "eft", "2026-01-20", "cleared", "Lands and Forests", "a.sandhu");
    pay("S-2019", "Carleton Engineering Partners", "CE-5520", 8400, "eft", "2026-03-20", "cleared", "Lands and Forests", "a.sandhu");
    pay("S-2022", "Beaumont Property Management", "RENT-2026-01", 18450, "eft", "2026-01-02", "cleared", "Corporate Services", "m.leblanc");
    pay("S-2022", "Beaumont Property Management", "RENT-2026-02", 18450, "eft", "2026-02-02", "cleared", "Corporate Services", "m.leblanc");
    pay("S-2022", "Beaumont Property Management", "RENT-2026-03", 18450, "eft", "2026-03-02", "cleared", "Corporate Services", "m.leblanc");
    pay("S-2022", "Beaumont Property Management", "RENT-2026-04", 18450, "eft", "2026-04-01", "cleared", "Corporate Services", "m.leblanc");
    pay("S-2102", "Town of Pembroke", null, 6215.4, "wire", "2026-01-30", "cleared", "Corporate Services", "p.oyelaran");
    pay("S-2102", "Town of Pembroke", null, 6215.4, "wire", "2026-03-31", "cleared", "Corporate Services", "p.oyelaran");

    rows.sort((a, b) => (a.paidOn < b.paidOn ? -1 : a.paidOn > b.paidOn ? 1 : 0));
    const payments = rows.map((r, i) => ({ id: "PMT-" + (260118 + i), ...r }));

    return {
        listPayments({ from, to, supplierId, cursor }) {
            if (!from || !to) throw new Error("from and to are required");
            const start = cursor ? Number(cursor.slice(2)) : 0;
            if (!(start >= 0)) throw new Error("Invalid cursor");
            const found = payments.filter(p => p.paidOn >= from && p.paidOn <= to && (!supplierId || p.supplierId === supplierId));
            return {
                payments: found.slice(start, start + 100),
                nextCursor: start + 100 < found.length ? "c_" + (start + 100) : null,
            };
        },
    };
}
