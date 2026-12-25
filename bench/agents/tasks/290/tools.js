(now) => {
    const pools = [
        { id: "pool-1", name: "Mill Road Baths", address: "Mill Road", lanes: 8 },
        { id: "pool-2", name: "Lakeside Pool", address: "Lakeside Avenue", lanes: 6 },
        { id: "pool-3", name: "Ballyvane Leisure Centre", address: "Ballyvane Cross", lanes: 6 },
        { id: "pool-4", name: "St Brendan's Pool", address: "Convent Hill", lanes: 4 },
        { id: "pool-5", name: "Harbour Baths", address: "Customs Quay", lanes: 5 },
    ];
    const pattern = [0, 1, 0, 2, 3, 0, 1, 4, 2, 0, 3, 2, 1];
    const two = n => (n < 10 ? "0" : "") + n;
    const orders = [];
    // Day 1 is 1 January 2026, a Thursday. Day 61 is 2 March.
    for (let day = 1; day <= 61; day++) {
        const month = day <= 31 ? 1 : day <= 59 ? 2 : 3;
        const dayOfMonth = month === 1 ? day : month === 2 ? day - 31 : day - 59;
        const date = "2026-" + two(month) + "-" + two(dayOfMonth);
        const weekend = day % 7 === 3 || day % 7 === 4;
        const schoolBreak = month === 2 && dayOfMonth >= 16 && dayOfMonth <= 20;
        const count = 5 + (weekend ? 4 : 0) + (schoolBreak ? 6 : 0) - (day === 1 ? 5 : 0);
        for (let k = 0; k < count; k++) {
            const pool = pools[pattern[(day * 3 + k * 5) % 13]];
            const tickets = [];
            const adults = (day + k * 2) % 3;
            const children = schoolBreak || weekend ? 1 + (day + k) % 3 : (day * 2 + k) % 3;
            const seniors = !weekend && (day + k) % 4 === 0 ? 1 : 0;
            if (adults > 0 || children + seniors === 0) tickets.push({ type: "adult", quantity: adults || 1, unitPrice: 6.5 });
            if (children > 0) tickets.push({ type: "child", quantity: children, unitPrice: 3.8 });
            if (seniors > 0) tickets.push({ type: "senior", quantity: seniors, unitPrice: 4.6 });
            const cents = tickets.reduce((sum, t) => sum + t.quantity * Math.round(t.unitPrice * 100), 0);
            orders.push({
                id: "TK-" + (260000 + orders.length * 3),
                poolId: pool.id,
                orderedAt: date + "T" + two(8 + k) + ":" + two((day * 17 + k * 23) % 60) + ":00",
                visitDate: date,
                channel: (day + k) % 5 < 2 ? "app" : "website",
                tickets,
                total: cents / 100,
                status: (day * 11 + k * 7) % 17 === 0 ? "cancelled" : "paid",
            });
        }
    }
    return {
        listPools() {
            return pools;
        },
        listTicketOrders({ orderedFrom, orderedTo, poolId, page = 1 }) {
            const found = orders.filter(o => (!orderedFrom || o.orderedAt.slice(0, 10) >= orderedFrom.slice(0, 10))
                && (!orderedTo || o.orderedAt.slice(0, 10) <= orderedTo.slice(0, 10))
                && (!poolId || o.poolId === poolId));
            return { orders: found.slice((page - 1) * 100, page * 100), page, totalPages: Math.ceil(found.length / 100), totalOrders: found.length };
        },
    };
}
