(now) => {
    const person = (id, title, firstName, lastName, house, street, town, postcode, email, phone) =>
        ({ id, type: "person", title, firstName, lastName, house, street, town, postcode, email, phone });
    const organisation = (id, lastName, house, street, town, postcode, email, phone) =>
        ({ id, type: "organisation", title: null, firstName: null, lastName, house, street, town, postcode, email, phone });

    const donors = [
        person("don_101", "Mrs", "Margaret", "Ellison", "14", "Church Lane", "Thirsk", "YO7 1QL", "m.ellison@example.org", "01845 555012"),
        person("don_102", "Mr", "Peter", "Ashworth", "Rose Cottage", "Back Lane", "Sowerby", "YO7 1JG", null, "01845 555140"),
        person("don_103", "Ms", "Susan", "Kaur", "3", "Station Road", "Thirsk", "YO7 1QH", "susan.kaur@example.org", null),
        person("don_104", "Mr", "David", "Hartley", "27", "Long Street", "Topcliffe", "YO7 3RW", "dhartley@example.org", null),
        person("don_105", "Miss", "Eileen", "Murray", "8", "Finkle Street", "Thirsk", null, null, "01845 555377"),
        person("don_106", "Mr", "Rhys", "Pritchard", "41", "Topcliffe Road", "Thirsk", "YO7 1RB", "rhys.p@example.org", null),
        organisation("don_107", "Thirsk Motor Services Ltd", "Unit 5", "Carlton Industrial Estate", "Thirsk", "YO7 3AB", "accounts@thirskmotors.example", "01845 555600"),
        person("don_108", "Mrs", "Joan", "Whitaker", "2", "Kirkgate", "Thirsk", "YO7 1PQ", null, "01845 555218"),
        person("don_109", "Mr", "Colin", "Barraclough", "Hill Top Farm", "Moor Road", "Felixkirk", "YO7 2DP", "colin@hilltop.example", null),
        person("don_110", "Dr", "Fatima", "Rahman", "19", "Ingramgate", "Thirsk", "YO7 1DD", "f.rahman@example.org", null),
        person("don_111", "Mr", "Graham", "Toller", "66", "Front Street", "Sowerby", "YO7 1JP", "g.toller@example.org", "01845 555093"),
        person("don_112", "Ms", "Harriet", "Lowe", null, null, null, null, "harriet.lowe@example.org", null),
        person("don_113", "Mr", "Ian", "Metcalfe", "11", "Millgate", "Thirsk", "YO7 1AA", null, null),
        person("don_114", "Mrs", "Nora", "Sowerby", "5", "The Green", "Dalton", "YO7 3HS", null, "01845 555451"),
        person("don_115", "Mr", "Oliver", "Finch", "The Old Forge", "Main Street", "Bagby", "YO7 2PF", "oliver.finch@example.org", null),
        person("don_116", "Ms", "Beth", "Garside", "33", "Norby", "Thirsk", "YO7 1BN", "bethgarside@example.org", null),
        organisation("don_117", "Rotary Club of Thirsk", null, null, "Thirsk", null, "secretary@rotarythirsk.example", null),
        person("don_118", "Mr", "Tomasz", "Zielinski", "9b", "Westgate", "Thirsk", "YO7 1QR", "t.zielinski@example.org", null),
    ];

    const declarations = [
        ["don_108", "2016-02-20", "2016-02-20", "2022-04-30", "paper"],
        ["don_104", "2018-10-06", "2018-10-06", "2026-07-31", "paper"],
        ["don_102", "2019-05-11", "2019-05-11", null, "paper"],
        ["don_113", "2020-07-03", "2020-07-03", "2025-12-31", "online"],
        ["don_101", "2021-03-02", "2021-03-02", null, "paper"],
        ["don_111", "2021-11-28", "2021-11-28", null, "online"],
        ["don_105", "2022-09-14", "2022-09-14", null, "phone"],
        ["don_109", "2023-04-22", "2023-04-22", null, "paper"],
        ["don_114", "2023-12-09", "2023-12-09", null, "paper"],
        ["don_108", "2024-09-01", "2024-09-01", null, "paper"],
        ["don_110", "2025-01-17", "2025-01-17", null, "online"],
        ["don_116", "2025-08-30", "2025-08-30", null, "online"],
        ["don_118", "2026-02-11", "2026-02-11", null, "online"],
        ["don_115", "2026-05-23", "2026-05-23", null, "paper"],
        ["don_103", "2026-06-15", "2026-06-15", null, "online"],
    ].map(([donorId, signedOn, validFrom, validUntil, source], i) => ({ id: "gad_" + (31 + i * 2), donorId, signedOn, validFrom, validUntil, source }));

    // date, kind, donor, amount, method, reference, refunded on
    const rows = [
        ["2026-01-17", "shop_sale", null, 48.5, "cash", "Winter jumble", null],
        ["2026-02-08", "donation", "don_109", 50, "cheque", null, null],
        ["2026-02-11", "donation", "don_118", 30, "card", "Website", null],
        ["2026-03-14", "event_ticket", "don_111", 24, "card", "Quiz night x3", null],
        ["2026-03-14", "event_ticket", "don_116", 16, "card", "Quiz night x2", null],
        ["2026-03-28", "donation", null, 71.38, "cash", "Tin, Co-op", null],
        ["2026-04-03", "donation", "don_116", 40, "card", "Website", null],
        ["2026-04-11", "donation", "don_110", 100, "bank_transfer", "Vet bills", null],
        ["2026-04-18", "donation", null, 63.12, "cash", "Tin, Co-op", null],
        ["2026-04-25", "donation", "don_107", 250, "bank_transfer", "Sponsor kennel 4", null],
        ["2026-05-02", "event_ticket", "don_110", 15, "card", "Dog show entry", null],
        ["2026-05-02", "event_ticket", "don_115", 15, "card", "Dog show entry", null],
        ["2026-05-02", "shop_sale", null, 212.4, "cash", "Dog show stall", null],
        ["2026-05-04", "donation", "don_113", 35, "cheque", null, null],
        ["2026-05-16", "donation", "don_108", 60, "cheque", "In memory of Bess", null],
        ["2026-05-23", "donation", "don_115", 45, "cash", "Open day", null],
        ["2026-05-23", "donation", "don_112", 20, "card", "Open day", null],
        ["2026-05-23", "donation", null, 138.9, "cash", "Open day bucket", null],
        ["2026-06-06", "donation", "don_109", 50, "card", "Website", "2026-06-08"],
        ["2026-06-06", "donation", "don_109", 50, "card", "Website", null],
        ["2026-06-13", "donation", "don_114", 25, "cash", null, null],
        ["2026-06-27", "donation", "don_118", 30, "card", "Website", null],
        ["2026-07-04", "donation", "don_117", 400, "cheque", "Summer appeal", null],
        ["2026-07-07", "donation", "don_111", 75, "bank_transfer", "Summer appeal", null],
        ["2026-07-08", "donation", "don_110", 80, "card", "Summer appeal", null],
        ["2026-07-11", "donation", "don_106", 40, "card", "Summer appeal", null],
        ["2026-07-18", "event_ticket", "don_101", 22, "cash", "Cream tea x2", null],
        ["2026-07-25", "donation", null, 57.65, "cash", "Tin, Golden Fleece", null],
        ["2026-08-05", "legacy", null, 1500, "cheque", "Estate of H. Dunning", null],
        ["2026-08-22", "donation", "don_116", 42.5, "card", "Website", null],
        ["2026-08-29", "donation", "don_104", 60, "cheque", "In memory of Jet", null],
        ["2026-09-06", "donation", "don_114", 25, "cash", null, null],
        ["2026-09-12", "shop_sale", null, 96.2, "cash", "Autumn jumble", null],
        ["2026-09-19", "donation", "don_108", 37.5, "cheque", null, null],
        ["2026-10-02", "donation", "don_115", 20, "card", "Website", null],
    ];
    const standingOrders = [
        ["don_101", "01", 20],
        ["don_103", "01", 15],
        ["don_106", "01", 10],
        ["don_102", "05", 10],
        ["don_105", "10", 12],
        ["don_104", "15", 25],
    ];
    for (let month = 1; month <= 9; month++) {
        standingOrders.forEach(([donorId, day, amount]) => {
            rows.push(["2026-0" + month + "-" + day, "donation", donorId, amount, "standing_order", "Monthly gift", null]);
        });
    }
    rows.push(["2026-10-01", "donation", "don_101", 20, "standing_order", "Monthly gift", null]);
    rows.push(["2026-10-01", "donation", "don_103", 15, "standing_order", "Monthly gift", null]);
    rows.push(["2026-10-01", "donation", "don_106", 10, "standing_order", "Monthly gift", null]);
    rows.push(["2026-10-05", "donation", "don_102", 10, "standing_order", "Monthly gift", null]);

    const income = rows
        .map((row, i) => ({ row, i }))
        .sort((a, b) => (a.row[0] < b.row[0] ? -1 : a.row[0] > b.row[0] ? 1 : a.i - b.i))
        .map(({ row: [date, kind, donorId, amount, method, reference, refundedOn] }, i) => ({
            id: "inc_" + (2210 + i), date, kind, donorId, amount, method, reference, refundedOn,
        }));

    return {
        listIncome({ from, to, page = 1 }) {
            const found = income.filter(x => (!from || x.date >= from) && (!to || x.date <= to));
            return {
                income: found.slice((page - 1) * 25, page * 25).map(x => ({ ...x })),
                page,
                nextPage: page * 25 < found.length ? page + 1 : null,
                totalCount: found.length,
            };
        },
        getDonor({ donorId }) {
            const donor = donors.find(d => d.id === donorId);
            if (!donor) throw new Error("Donor not found: " + donorId);
            return { ...donor };
        },
        listGiftAidDeclarations() {
            return { declarations: declarations.map(d => ({ ...d })) };
        },
    };
}
