(now) => {
    const account = (id, name, type, street, city, postcode, industry) => ({ id, name, type, street, city, state: "VIC", postcode, industry });
    const accounts = [
        account("A-5012", "Barwon Valley Health", "customer", "88 Ryrie Street", "Geelong", "3220", "Healthcare"),
        account("A-5027", "Bellarine Water", "customer", "14 Gheringhap Street", "Geelong", "3220", "Utilities"),
        account("A-5033", "Corio Bay Shipbuilding", "customer", "3 Wharf Road", "Geelong", "3214", "Manufacturing"),
        account("A-5041", "Eastern Beach Aquatic Centre", "customer", "20 Hearne Parade", "Geelong", "3220", "Leisure"),
        account("A-5048", "Greater Geelong Parks and Works", "customer", "170 Bourke Crescent", "Geelong", "3216", "Local government"),
        account("A-5055", "Lara Glasshouse Growers", "former_customer", "61 Mill Road", "Geelong", "3212", "Agriculture"),
        account("A-5060", "Moorabool Freight", "customer", "9 Crows Road", "Geelong", "3218", "Transport"),
        account("A-5066", "Otway Timber Products", "customer", "245 Portarlington Road", "Geelong", "3219", "Manufacturing"),
        account("A-5071", "Pako Street Aged Care", "customer", "112 Pakington Street", "Geelong", "3218", "Healthcare"),
        account("A-5079", "Waurn Ponds Cement Works", "prospect", "1 Quarry Lane", "Geelong", "3216", "Manufacturing"),
        account("A-5083", "Ballarat Base Laundry", "customer", "7 Doveton Street", "Ballarat", "3350", "Healthcare"),
        account("A-5090", "Colac Dairy Works", "customer", "33 Murray Street", "Colac", "3250", "Food"),
    ];
    const contact = (id, accountId, name, jobTitle, isPrimary, phone, email) => ({ id, accountId, name, jobTitle, isPrimary, phone, email });
    const contacts = [
        contact("P-811", "A-5012", "Graham Stubbs", "Accounts Payable", false, "03 5550 0140", "gstubbs@barwonvalleyhealth.example"),
        contact("P-812", "A-5012", "Denise Okafor", "Procurement Manager", true, "03 5550 0142", "dokafor@barwonvalleyhealth.example"),
        contact("P-815", "A-5027", "Hamish Lockwood", "Safety Lead", true, "03 5550 0118", "hamish.lockwood@bellarinewater.example"),
        contact("P-819", "A-5033", "Luke Petrakis", "Yard Manager", true, "03 5550 0163", "luke@coriobayship.example"),
        contact("P-820", "A-5033", "Jan Whitford", "Office Manager", false, "03 5550 0160", null),
        contact("P-824", "A-5041", "Mei-Ling Chow", "Centre Manager", true, "03 5550 0175", "mchow@easternbeachaquatic.example"),
        contact("P-828", "A-5048", "Robert Dunstan", "Depot Supervisor", false, "03 5550 0101", null),
        contact("P-829", "A-5048", "Anita Vukovic", "Contracts Officer", true, "03 5550 0104", "anita.vukovic@ggparks.example"),
        contact("P-833", "A-5055", "Les Hargreaves", "Owner", true, "03 5550 0189", null),
        contact("P-836", "A-5060", "Sanjay Mehta", "Fleet Manager", true, "03 5550 0127", "sanjay@mooraboolfreight.example"),
        contact("P-840", "A-5066", "Tracey Coburn", "Operations Manager", true, "03 5550 0196", "tcoburn@otwaytimber.example"),
        contact("P-843", "A-5071", "Yvonne Baird", "Facility Manager", true, null, "yvonne.baird@pakostreetcare.example"),
        contact("P-844", "A-5071", "Colin Rudd", "Maintenance", false, "03 5550 0133", null),
        contact("P-847", "A-5079", "Peta Lindsay", "Site Buyer", true, "03 5550 0152", null),
        contact("P-850", "A-5083", "Noel Fitzgerald", "Manager", true, "03 5550 0211", null),
        contact("P-853", "A-5090", "Sue Kendrick", "Buyer", true, "03 5550 0224", null),
    ];
    const deal = (id, accountId, name, status, value, expectedCloseDate) => ({ id, accountId, name, status, value, expectedCloseDate });
    const deals = [
        deal("D-2204", "A-5012", "Gloves and gowns, 12 months", "open", 48500, "2026-04-30"),
        deal("D-2231", "A-5012", "Eyewash stations", "open", 12000, "2026-03-20"),
        deal("D-2077", "A-5012", "Safety signage", "won", 5300, "2025-09-12"),
        deal("D-2216", "A-5027", "Hi-vis uniforms", "open", 31250, "2026-05-15"),
        deal("D-2240", "A-5027", "Gas detectors", "open", null, null),
        deal("D-2119", "A-5033", "Welding helmets", "lost", 9900, "2025-12-01"),
        deal("D-2228", "A-5033", "Fall arrest harnesses", "open", 7800, "2026-03-31"),
        deal("D-2198", "A-5041", "First aid rooms", "won", 6900, "2026-02-20"),
        deal("D-2236", "A-5041", "Chemical storage cabinet", "open", 4400, "2026-04-10"),
        deal("D-2180", "A-5048", "Workwear panel contract", "open", 82000, "2026-06-30"),
        deal("D-2222", "A-5048", "Traffic cones and barriers", "open", 14000, "2026-03-27"),
        deal("D-1990", "A-5060", "Driver boots", "won", 11200, "2025-07-30"),
        deal("D-2101", "A-5060", "Reflective vests", "lost", 3700, "2025-11-18"),
        deal("D-2219", "A-5066", "Hearing protection program", "open", 22900, "2026-04-17"),
        deal("D-2208", "A-5071", "Non-slip footwear", "open", 15300, "2026-03-25"),
        deal("D-2243", "A-5079", "Dust masks trial", "open", 5600, "2026-04-02"),
        deal("D-2225", "A-5083", "Laundry aprons", "open", 8800, "2026-04-08"),
    ];
    const order = (id, accountId, orderDate, status, total) => ({ id, accountId, orderDate, status, total });
    const orders = [
        order("SO-70418", "A-5027", "2026-02-26", "confirmed", 3120.5),
        order("SO-70402", "A-5033", "2026-02-24", "cancelled", 1890),
        order("SO-70377", "A-5012", "2026-02-19", "shipped", 7744.8),
        order("SO-70340", "A-5083", "2026-02-13", "delivered", 965),
        order("SO-70331", "A-5066", "2026-02-11", "delivered", 2408.75),
        order("SO-70255", "A-5033", "2026-01-28", "delivered", 5210),
        order("SO-70219", "A-5012", "2026-01-21", "delivered", 6903.2),
        order("SO-70164", "A-5090", "2026-01-12", "delivered", 1417.3),
        order("SO-70022", "A-5071", "2025-12-09", "delivered", 2266),
        order("SO-69871", "A-5048", "2025-11-20", "cancelled", 15800),
        order("SO-69850", "A-5048", "2025-11-14", "delivered", 15080),
        order("SO-69744", "A-5027", "2025-10-30", "delivered", 4871.9),
        order("SO-69610", "A-5066", "2025-10-02", "delivered", 1980.4),
        order("SO-69212", "A-5060", "2025-08-06", "delivered", 11200),
        order("SO-68805", "A-5071", "2025-06-17", "delivered", 1745.5),
        order("SO-68127", "A-5055", "2025-03-05", "delivered", 640),
    ];
    const supportCase = (id, accountId, type, subject, status, openedOn) => ({ id, accountId, type, subject, status, openedOn });
    const cases = [
        supportCase("CS-3301", "A-5060", "complaint", "Boots split after two weeks", "closed", "2025-08-25"),
        supportCase("CS-3388", "A-5048", "complaint", "Vests delivered in the wrong class", "waiting_for_customer", "2025-11-24"),
        supportCase("CS-3417", "A-5012", "complaint", "Short delivery, 4 cartons of gloves", "in_progress", "2026-01-29"),
        supportCase("CS-3422", "A-5033", "question", "Is the harness certificate included?", "new", "2026-02-02"),
        supportCase("CS-3425", "A-5071", "return", "Wrong shoe sizes", "in_progress", "2026-02-05"),
        supportCase("CS-3431", "A-5066", "complaint", "Ear muffs arrived damaged", "new", "2026-02-16"),
        supportCase("CS-3436", "A-5012", "complaint", "Invoice sent to old address", "closed", "2026-02-18"),
        supportCase("CS-3440", "A-5048", "complaint", "No reply to request for sizes", "new", "2026-02-27"),
        supportCase("CS-3441", "A-5090", "complaint", "Late delivery", "new", "2026-02-27"),
    ];
    const check = id => {
        if (!accounts.some(a => a.id === id)) throw new Error("Account not found: " + id);
    };
    const copies = list => list.map(x => ({ ...x }));
    return {
        listAccounts({ city, type }) {
            const wanted = String(city).toLowerCase().trim();
            return { accounts: copies(accounts.filter(a => a.city.toLowerCase() === wanted && (!type || a.type === type))) };
        },
        listContacts({ accountId }) {
            check(accountId);
            return { contacts: copies(contacts.filter(c => c.accountId === accountId)) };
        },
        listDeals({ accountId, status }) {
            check(accountId);
            return { deals: copies(deals.filter(d => d.accountId === accountId && (!status || d.status === status))) };
        },
        listOrders({ accountId, limit = 10 }) {
            check(accountId);
            return { orders: copies(orders.filter(o => o.accountId === accountId).slice(0, limit)) };
        },
        listCases({ accountIds }) {
            accountIds.forEach(check);
            return { cases: copies(cases.filter(c => accountIds.includes(c.accountId))) };
        },
    };
}
