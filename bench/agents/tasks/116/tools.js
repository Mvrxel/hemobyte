(now) => {
    const carriers = [
        { id: "C-ALD", name: "Alder Home Delivery", contractEnds: "2027-03-31", accountManager: "Denise Okafor" },
        { id: "C-BRX", name: "Braxton Freight", contractEnds: "2026-12-31", accountManager: "Paul Lindqvist" },
        { id: "C-CMB", name: "Cumberland Final Mile", contractEnds: "2027-06-30", accountManager: null },
        { id: "C-PIN", name: "Pinnacle Van Lines", contractEnds: "2026-12-31", accountManager: "Teresa Vang" },
        { id: "C-TRI", name: "TriState Movers", contractEnds: "2028-01-31", accountManager: "Marcus Bell" },
    ];

    const months = ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09"];
    const shipmentsPerMonth = {
        "C-ALD": { threshold: [812, 840, 871, 903, 866], white_glove: [205, 214, 220, 241, 228] },
        "C-BRX": { threshold: [1104, 1131, 1098, 1172, 1140], white_glove: [0, 0, 0, 0, 0] },
        "C-CMB": { threshold: [402, 418, 455, 470, 492], white_glove: [131, 140, 138, 152, 149] },
        "C-PIN": { threshold: [366, 351, 340, 318, 297], white_glove: [98, 92, 90, 81, 77] },
        "C-TRI": { threshold: [590, 604, 633, 641, 655], white_glove: [61, 66, 70, 74, 79] },
    };
    const costPerShipment = { threshold: 86, white_glove: 164 };

    const volumes = [];
    months.forEach((month, m) => {
        carriers.forEach(carrier => {
            ["threshold", "white_glove"].forEach(service => {
                const shipments = shipmentsPerMonth[carrier.id][service][m];
                if (shipments > 0) {
                    volumes.push({ carrierId: carrier.id, month, service, shipments, freightCost: shipments * costPerShipment[service] });
                }
            });
        });
    });

    const claimCarriers = ["C-PIN", "C-ALD", "C-BRX", "C-CMB", "C-PIN", "C-BRX", "C-TRI", "C-ALD", "C-PIN", "C-BRX", "C-CMB"];
    const types = ["damage", "damage", "delay", "damage", "loss", "damage", "damage"];
    const statuses = ["paid", "accepted", "rejected", "paid", "withdrawn", "open", "paid", "accepted", "rejected", "paid", "open", "withdrawn", "paid"];
    const categories = ["Sofas", "Dining tables", "Wardrobes", "Beds", "Glass cabinets", "Desks"];
    const two = n => (n < 10 ? "0" : "") + n;

    const claims = [];
    for (let i = 0; i < 175; i++) {
        const m = Math.floor(i / 35);
        const day = 1 + (i * 11) % 28;
        const openedDay = 1 + (i * 5) % 28;
        const status = statuses[(i * 5) % statuses.length];
        const amountClaimed = 85 + (i * 137) % 1240;
        claims.push({
            id: "CLM-" + (7102 + i),
            shipmentId: "S" + (5520013 + i * 391),
            carrierId: claimCarriers[(i * 3) % claimCarriers.length],
            type: types[i % types.length],
            shippedOn: months[m] + "-" + two(day),
            openedOn: openedDay > day ? months[m] + "-" + two(openedDay) : "2026-" + two(m + 6) + "-" + two(m === 4 ? 1 + i % 5 : openedDay),
            amountClaimed,
            amountPaid: status === "paid" ? Math.round(amountClaimed * 0.8) : null,
            status,
            productCategory: categories[(i * 7) % 6],
        });
    }

    return {
        listCarriers() {
            return carriers;
        },
        getMonthlyVolumes({ month }) {
            return volumes.filter(v => v.month === month);
        },
        listClaims({ shippedFrom, shippedTo, carrierId, type, page = 1 }) {
            const found = claims.filter(c =>
                (!shippedFrom || c.shippedOn >= shippedFrom) &&
                (!shippedTo || c.shippedOn <= shippedTo) &&
                (!carrierId || c.carrierId === carrierId) &&
                (!type || c.type === type));
            return { claims: found.slice((page - 1) * 40, page * 40), nextPage: page * 40 < found.length ? page + 1 : null };
        },
    };
}
