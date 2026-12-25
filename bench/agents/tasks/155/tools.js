(now) => {
    const hoodie = (colour, size, quantity = 1) => ({ product: "Club hoodie", colour, size, quantity, unitPrice: 34 });
    const beanie = (quantity = 1) => ({ product: "Club beanie", colour: "Navy", size: null, quantity, unitPrice: 12 });
    const N = "Navy", G = "Heather grey";
    const hoodieOrders = [
        ["Priya Raman", "seniors", "paid", [hoodie(N, "M")]],
        ["Callum Reeve", "seniors", "paid", [hoodie(N, "L"), beanie()]],
        ["Imogen Hartley", "juniors", "paid", [hoodie(G, "S")]],
        ["Geoff Tanner", "masters", "paid", [hoodie(N, "XL"), hoodie(G, "XL")]],
        ["Ella Whitcombe", "juniors", "awaiting_payment", [hoodie(N, "S")]],
        ["Marcus Bell", "seniors", "paid", [hoodie(N, "L")]],
        ["Sarah Lindon", "masters", "paid", [hoodie(G, "M"), beanie(2)]],
        ["Tom Achterberg", "coaches", "paid", [hoodie(N, "XL", 2)]],
        ["Freya Donnelly", "juniors", "paid", [hoodie(N, "XS")]],
        ["Oscar Pym", "juniors", "cancelled", [hoodie(N, "M")]],
        ["Oscar Pym", "juniors", "paid", [hoodie(N, "L")]],
        ["Beatrice Shaw", "masters", "paid", [hoodie(G, "S"), beanie()]],
        ["Nikhil Desai", "seniors", "paid", [hoodie(N, "M"), hoodie(G, "M")]],
        ["Lorna McKay", "masters", "paid", [beanie(2)]],
        ["Jack Fairbairn", "seniors", "paid", [hoodie(G, "L")]],
        ["Harriet Cole", "seniors", "paid", [hoodie(N, "S")]],
        ["Ben Okonkwo", "seniors", "awaiting_payment", [hoodie(N, "XL"), beanie()]],
        ["Megan Prior", "juniors", "paid", [hoodie(G, "XS")]],
        ["Robert Alder", "masters", "paid", [hoodie(N, "XXL")]],
        ["Zoe Fenwick", "seniors", "paid", [hoodie(N, "M")]],
        ["Dan Kowalczyk", "coaches", "paid", [hoodie(N, "L"), hoodie(G, "L")]],
        ["Alice Beaumont", "juniors", "paid", [hoodie(N, "S")]],
        ["Peter Stroud", "masters", "paid", [hoodie(G, "L"), beanie()]],
        ["Rhys Morgan", "seniors", "paid", [hoodie(N, "L")]],
        ["Chloe Abbott", "juniors", "cancelled", [hoodie(G, "S")]],
        ["Vanessa Hurst", "masters", "paid", [hoodie(N, "M", 2)]],
        ["Will Garside", "seniors", "paid", [hoodie(N, "XL")]],
        ["Isla Thorne", "juniors", "paid", [hoodie(N, "XS"), beanie()]],
        ["Fergus Kane", "seniors", "paid", [hoodie(G, "M")]],
        ["Judith Marlow", "masters", "awaiting_payment", [hoodie(G, "L")]],
        ["Tariq Aziz", "seniors", "paid", [hoodie(N, "M")]],
        ["Lucy Penrose", "juniors", "paid", [hoodie(G, "S")]],
        ["Simon Yates", "coaches", "paid", [hoodie(N, "XXL"), hoodie(G, "XXL")]],
        ["Hannah Cripps", "seniors", "paid", [hoodie(N, "S")]],
        ["Edward Lyle", "masters", "paid", [hoodie(N, "L"), beanie(3)]],
        ["Molly Sefton", "juniors", "paid", [hoodie(N, "M")]],
        ["George Whitlam", "juniors", "paid", [hoodie(N, "M")]],
        ["Anneke Visser", "masters", "paid", [hoodie(G, "M")]],
        ["Sam Rowntree", "seniors", "paid", [hoodie(N, "L")]],
        ["Joe Rowntree", "juniors", "paid", [hoodie(N, "S")]],
        ["Kirsty Bain", "seniors", "awaiting_payment", [hoodie(N, "S"), hoodie(G, "S")]],
        ["Philip Nash", "masters", "paid", [hoodie(N, "XL")]],
        ["Amelia Croft", "juniors", "paid", [hoodie(G, "XS")]],
        ["David Osei", "seniors", "paid", [hoodie(G, "XL")]],
        ["Rachel Winter", "coaches", "paid", [hoodie(N, "M"), beanie()]],
        ["Luke Hadley", "seniors", "paid", [hoodie(N, "L")]],
        ["Nina Falk", "seniors", "cancelled", [hoodie(N, "S"), beanie()]],
        ["Martin Frost", "masters", "paid", [hoodie(N, "L"), hoodie(G, "L")]],
        ["Tilly Bannister", "juniors", "paid", [hoodie(N, "S")]],
        ["Owen Bright", "juniors", "paid", [hoodie(N, "M")]],
        ["Claire Dunmore", "masters", "paid", [hoodie(G, "M"), beanie()]],
        ["Archie Vane", "juniors", "awaiting_payment", [hoodie(N, "M")]],
        ["Patrick Sloane", "seniors", "paid", [hoodie(N, "XL")]],
        ["Gemma Tuck", "seniors", "paid", [hoodie(N, "M")]],
        ["Henry Ashdown", "masters", "paid", [hoodie(G, "XL"), beanie(2)]],
        ["Rosie Kemp", "juniors", "paid", [hoodie(N, "S")]],
    ];
    const shirt = (size, quantity = 1) => ({ product: "Regatta T-shirt", colour: "White", size, quantity, unitPrice: 15 });
    const shirtOrders = [
        ["Marcus Bell", "seniors", "paid", [shirt("L")]],
        ["Priya Raman", "seniors", "paid", [shirt("M")]],
        ["Tom Achterberg", "coaches", "paid", [shirt("XL", 2)]],
        ["Sarah Lindon", "masters", "paid", [shirt("M")]],
        ["Rosie Kemp", "juniors", "paid", [shirt("S")]],
        ["Peter Stroud", "masters", "cancelled", [shirt("L")]],
    ];
    const oldHoodieOrders = [
        ["Geoff Tanner", "masters", "paid", [hoodie("Burgundy", "XL")]],
        ["Harriet Cole", "seniors", "paid", [hoodie("Burgundy", "S")]],
        ["Simon Yates", "coaches", "paid", [hoodie("Burgundy", "XXL")]],
        ["Vanessa Hurst", "masters", "paid", [hoodie("Burgundy", "M")]],
    ];
    const toOrders = (rows, first) => rows.map(([memberName, squad, status, lines], i) => ({ id: "PO-" + (first + i), memberName, squad, status, lines }));
    const byCampaign = {
        cmp_26w: toOrders(hoodieOrders, 1180),
        cmp_26s: toOrders(shirtOrders, 1121),
        cmp_24w: toOrders(oldHoodieOrders, 702),
    };
    const campaigns = [
        { id: "cmp_26w", title: "Winter hoodies and beanies 2026", opensAt: "2026-09-21T07:00:00Z", closesAt: "2026-10-18T21:00:00Z", state: "closed", orderCount: hoodieOrders.length },
        { id: "cmp_26s", title: "Regatta T-shirts 2026", opensAt: "2026-04-13T07:00:00Z", closesAt: "2026-05-03T21:00:00Z", state: "closed", orderCount: shirtOrders.length },
        { id: "cmp_24w", title: "Winter hoodies 2024", opensAt: "2024-09-23T07:00:00Z", closesAt: "2024-10-20T21:00:00Z", state: "closed", orderCount: oldHoodieOrders.length },
    ];
    const contacts = [
        { id: "ct_11", name: "Tamsin Reid", company: null, email: "tamsin.reid@example.com", phone: "07700 900321" },
        { id: "ct_12", name: "Tamsin Okafor", company: "Inkwell Print & Stitch", email: "tamsin@inkwell-print.example", phone: "01632 960118" },
        { id: "ct_13", name: "Accounts", company: "Inkwell Print & Stitch", email: "accounts@inkwell-print.example", phone: null },
        { id: "ct_14", name: "Graham Pool", company: "Riverside Trophies", email: "graham@riverside-trophies.example", phone: "01632 960247" },
        { id: "ct_15", name: "Lena Marsh", company: "Upton Boat Repairs", email: "lena@uptonboats.example", phone: "01632 960835" },
        { id: "ct_16", name: "Geoff Tanner", company: null, email: "geoff.tanner@example.com", phone: "07700 900654" },
    ];
    const sent = [];
    return {
        listCampaigns() {
            return campaigns;
        },
        listPreOrders({ campaignId, page = 1 }) {
            const found = byCampaign[campaignId];
            if (!found) throw new Error("Unknown campaign: " + campaignId);
            return { orders: found.slice((page - 1) * 25, page * 25), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        searchContacts({ query }) {
            const q = query.toLowerCase();
            return contacts.filter(c => c.name.toLowerCase().indexOf(q) >= 0 || (c.company || "").toLowerCase().indexOf(q) >= 0);
        },
        sendEmail({ to, subject, body }) {
            if (!to || to.indexOf("@") < 1) throw new Error("Not a valid e-mail address: " + to);
            if (!body) throw new Error("The message is empty");
            sent.push({ to, subject, body });
            return { messageId: "msg_" + (90410 + sent.length) };
        },
    };
}
