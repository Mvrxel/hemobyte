(now) => {
    // name, brand, category, price, active, share of the order lines, one in how many comes back, reasons in turn
    const S = "too_small", L = "too_large", U = "uncomfortable", P = "not_as_pictured", F = "faulty", C = "changed_mind";
    const table = [
        ["Pip first walker", "Tutti", "sneakers", 49.95, true, 7, 5, [S, S, L, S, null, S]],
        ["Dash runner", "Kivo", "sneakers", 54.95, true, 8, 11, [S, L, C, S]],
        ["Dash runner velcro", "Kivo", "sneakers", 56.95, true, 5, 12, [C, L, C]],
        ["Canvas low", "Mole & Fox", "sneakers", 34.95, true, 7, 12, [L, P, L]],
        ["Canvas high", "Mole & Fox", "sneakers", 39.95, true, 7, 4, [U, L, U, null, U, S]],
        ["Court classic", "Kivo", "sneakers", 59.95, true, 4, 10, [S, S]],
        ["Trail boot", "Nordpaw", "boots", 79.95, true, 5, 6, [L, U, L, L]],
        ["Chelsea boot", "Mole & Fox", "boots", 69.95, true, 5, 7, [S, P, S]],
        ["Snow boot Yeti", "Nordpaw", "boots", 74.95, true, 1, 2, [L, L, C]],
        ["Beach sandal", "Tutti", "sandals", 24.95, true, 9, 14, [C, S, C]],
        ["Hiking sandal", "Nordpaw", "sandals", 44.95, true, 9, 4, [L, U, L, L, C]],
        ["Glitter sandal", "Tutti", "sandals", 29.95, false, 6, 3, [P, P, F, P, C]],
        ["Clog", "Bobbel", "sandals", 27.95, true, 6, 9, [L, C]],
        ["Felt slipper fox", "Bobbel", "slippers", 22.95, true, 3, 13, [S]],
        ["Felt slipper bear", "Bobbel", "slippers", 22.95, true, 2, 8, [S, C]],
        ["Ballet slipper", "Tutti", "slippers", 19.95, true, 1, 2, [S, S, S]],
        ["Puddle boot", "Bobbel", "rainwear", 32.95, true, 7, 8, [L, S, L]],
        ["Lined puddle boot", "Bobbel", "rainwear", 39.95, true, 3, 9, [L]],
    ];
    const products = table.map(([name, brand, category, price, active], i) => ({ id: "P" + (401 + i), name, brand, category, price, active }));
    const months = [["06", 30], ["07", 31], ["08", 31], ["09", 30], ["10", 31], ["11", 30]];
    const dayName = n => {
        let m = 0;
        while (n >= months[m][1]) { n -= months[m][1]; m++; }
        return "2026-" + months[m][0] + "-" + (n < 9 ? "0" : "") + (n + 1);
    };
    const pool = [];
    for (let round = 0; round < 9; round++) table.forEach((t, i) => { if (t[5] > round) pool.push(i); });
    const orders = [];
    const returns = [];
    const sold = table.map(() => 0);
    for (let i = 0; i < 420; i++) {
        const day = Math.floor(i * 153 / 420);
        const cancelled = i % 19 === 7;
        const lines = [];
        let cents = 0;
        const count = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
        for (let k = 0; k < count; k++) {
            const p = pool[(i * 43 + k * 17) % pool.length];
            if (lines.some(l => l.productId === products[p].id)) continue;
            const quantity = (i + k) % 23 === 0 ? 2 : 1;
            lines.push({ productId: products[p].id, size: 20 + (i * 7 + k * 5) % 16, quantity });
            cents += Math.round(products[p].price * 100) * quantity;
            if (cancelled) continue;
            sold[p]++;
            const every = table[p][6];
            if (sold[p] % every === 1) {
                const reasons = table[p][7];
                const nth = (sold[p] - 1) / every;
                returns.push({
                    orderId: "KS-" + (15200 + i),
                    day: day + 6 + (i * 5 + k) % 17,
                    status: nth % 9 === 4 ? "withdrawn" : "received",
                    productId: products[p].id,
                    quantity,
                    reason: reasons[nth % reasons.length],
                });
            }
        }
        orders.push({ id: "KS-" + (15200 + i), placedOn: dayName(day), status: cancelled ? "cancelled" : "completed", lines, total: cents / 100 });
    }
    returns.sort((a, b) => a.day - b.day || (a.orderId < b.orderId ? -1 : 1));
    const returnList = returns.map(({ orderId, day, status, productId, quantity, reason }, i) => ({
        id: "RT-" + (3301 + i), orderId, requestedOn: dayName(day), status: status === "received" && day > 160 ? "registered" : status, productId, quantity, reason,
    }));
    const pageOf = (list, page, size) => ({ rows: list.slice((page - 1) * size, page * size), pageCount: Math.max(1, Math.ceil(list.length / size)) });
    return {
        listProducts({ category } = {}) {
            return products.filter(p => !category || p.category === category);
        },
        listOrders({ placedFrom, placedTo, page = 1 } = {}) {
            const found = orders.filter(o => (!placedFrom || o.placedOn >= placedFrom) && (!placedTo || o.placedOn <= placedTo));
            const { rows, pageCount } = pageOf(found, page, 100);
            return { orders: rows, page, pageCount };
        },
        listReturns({ requestedFrom, requestedTo, page = 1 } = {}) {
            const found = returnList.filter(r => (!requestedFrom || r.requestedOn >= requestedFrom) && (!requestedTo || r.requestedOn <= requestedTo));
            const { rows, pageCount } = pageOf(found, page, 50);
            return { returns: rows, page, pageCount };
        },
    };
}
