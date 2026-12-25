(now) => {
    // name, kind, city, contact, usual order in euros, last month with an order (null: still ordering)
    const rows = [
        ["Brasserie De Linde", "restaurant", "Utrecht", "Marieke Postma", 410, null],
        ["Wijnhuis Verhoeven", "shop", "Amersfoort", "Kees Verhoeven", 780, null],
        ["Bistro Noord", "restaurant", "Amsterdam", "Sanne de Wit", 690, "2025-11"],
        ["Trattoria Lucia", "restaurant", "Utrecht", "Lucia Ferraro", 320, null],
        ["Van Dam Catering", "caterer", "Hilversum", "Joost van Dam", 950, null],
        ["Eetcafé 't Hoekje", "restaurant", "Zeist", null, 180, "2025-06"],
        ["Hotel Zonneveld", "restaurant", "Apeldoorn", "Petra Zonneveld", 860, "2025-12"],
        ["De Kurk", "shop", "Arnhem", "Bram Hendriks", 540, null],
        ["Restaurant Saffraan", "restaurant", "Den Haag", "Nadia El Amrani", 610, null],
        ["J. Terpstra", "private", "Baarn", "Jelle Terpstra", 95, null],
        ["Café Bellevue", "restaurant", "Leiden", "Tim Bakker", 370, "2025-10"],
        ["Slijterij Molenaar", "shop", "Gouda", "Ans Molenaar", 455, null],
        ["Het Oude Raadhuis", "restaurant", "Woerden", "Femke Smit", 730, "2025-12"],
        ["Kaas & Co", "shop", "Alkmaar", "Dirk Visser", 265, null],
        ["Feestfabriek Oost", "caterer", "Deventer", "Ilse Mulder", 820, "2025-09"],
        ["Restaurant Aan de Vecht", "restaurant", "Maarssen", "Pieter Kuipers", 505, null],
        ["M. Oosterhuis", "private", "Bussum", "Marga Oosterhuis", 130, "2025-05"],
        ["Tapas Bar Olé", "restaurant", "Nijmegen", "Carlos Rivas", 350, null],
        ["Landgoed De Eik", "caterer", "Doorn", "Willemijn van Rees", 900, null],
        ["Wijnbar Rood", "restaurant", "Haarlem", "Esther Vos", 640, "2025-08"],
        ["Bakkerij en Lunchroom Pol", "restaurant", "Ede", "Gerda Pol", 150, null],
        ["De Gouden Druif", "shop", "Breda", "Ruud Janssen", 575, "2025-12"],
        ["Restaurant Kade 9", "restaurant", "Rotterdam", "Yara Bouman", 770, null],
        ["Buurtsuper Ceylan", "shop", "Utrecht", "Emre Ceylan", 220, null],
        ["Theater De Vlinder", "caterer", "Tilburg", "Roos Willems", 310, "2025-11"],
        ["Vino Vero", "shop", "Maastricht", "Paolo Conti", 495, null],
        ["Strandpaviljoen Zilt", "restaurant", "Zandvoort", "Niels Dekker", 680, "2025-09"],
        ["H. en L. Brouwer", "private", "Houten", "Hans Brouwer", 110, null],
    ];
    const customers = rows.map((r, i) => ({
        id: "R" + (1007 + i * 6),
        name: r[0],
        kind: r[1],
        city: r[2],
        contactPerson: r[3],
        phone: i === 5 ? null : "085 555 0" + (112 + i * 23),
        email: i % 9 === 5 ? null : "wijn" + (i + 1) + "@example.com",
    }));

    const months = ["2024-11", "2024-12", "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03"];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const cents = n => Math.round(n * 100) / 100;
    const invoices = [];
    const counters = {};
    let n = 0;
    months.forEach((month, m) => {
        for (let k = 0; k < 18; k++) {
            n++;
            let c = (n * 11 + m * 5) % rows.length;
            while (rows[c][5] && month > rows[c][5]) c = (c + 1) % rows.length;
            const year = month.slice(0, 4);
            counters[year] = (counters[year] || (year === "2024" ? 212 : 0)) + 1;
            const credit = n % 23 === 7;
            const size = rows[c][4] * (70 + (n * 37) % 61) / 100 + (n % 4) * 12.5;
            const net = cents(credit ? -size / 6 : size);
            const vat = cents(net * 0.21);
            invoices.push({
                number: year + "-" + ("000" + counters[year]).slice(-4),
                type: credit ? "credit_note" : "invoice",
                customerId: customers[c].id,
                customerName: customers[c].name,
                issuedOn: month + "-" + two(1 + Math.floor(k * 25 / 18)),
                net,
                vat,
                gross: cents(net + vat),
                status: n % 41 === 9 ? "void" : month >= "2026-02" && n % 3 === 0 ? "open" : "paid",
            });
        }
    });
    invoices.reverse();

    return {
        listInvoices({ from, to, customerId, page = 1 }) {
            const found = invoices.filter(i => (!from || i.issuedOn >= from) && (!to || i.issuedOn <= to) && (!customerId || i.customerId === customerId));
            return { invoices: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null };
        },
        getCustomer({ id }) {
            const found = customers.find(c => c.id === id);
            if (!found) throw new Error("Customer not found: " + id);
            return found;
        },
    };
}
