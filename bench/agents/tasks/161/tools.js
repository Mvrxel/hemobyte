(now) => {
    const clients = [
        { id: "cl_2041", name: "Hanse Kurier GmbH", vatId: "DE811904523", paymentTermDays: 14 },
        { id: "cl_2055", name: "Blumen Petersen", vatId: null, paymentTermDays: 7 },
        { id: "cl_2060", name: "Nordlicht-Apotheke", vatId: "DE264410987", paymentTermDays: 30 },
        { id: "cl_2072", name: "Kartonagen Wulf KG", vatId: "DE198307761", paymentTermDays: 30 },
    ];
    const days = [
        "2026-10-29", "2026-10-30",
        "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06",
        "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13",
        "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20",
        "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27",
        "2026-11-30", "2026-12-01",
    ];
    const streets = ["Waller Heerstraße", "Kornstraße", "Schwachhauser Ring", "Hastedter Osterdeich", "Gröpelinger Heerstraße", "Buntentorsteinweg", "Findorffstraße", "Parkallee", "Osterholzer Landstraße", "Vegesacker Straße", "Georg-Bitter-Straße"];
    const people = ["Meyer", "Yilmaz", "Kück", "Lampe", "Nowak", "Behrmann", "Osmers", "Tietjen", "Schröder"];
    // Which client the 14 stops of a day belong to
    const plan = [0, 0, 1, 0, 0, 2, 0, 3, 0, 0, 1, 0, 0, 2];

    const stops = [];
    days.forEach((date, d) => {
        plan.forEach((client, k) => {
            const i = d * plan.length + k;
            const result = (i * 7) % 29 === 3 ? "cancelled" : (i * 13) % 41 === 5 ? "refused" : (i * 31) % 17 < 2 ? "nobody_home" : "delivered";
            const parcels = [];
            const count = i % 9 === 4 ? 3 : i % 5 === 2 ? 2 : 1;
            for (let p = 0; p < count; p++) {
                parcels.push({ barcode: "00340" + (4711000 + i * 23 + p), weightKg: ((i * 37 + p * 91) % 312) / 10 + 0.4 });
            }
            stops.push({
                id: "st_" + (90100 + i),
                clientId: clients[client].id,
                date,
                position: k + 1,
                address: streets[(i * 5) % streets.length] + " " + (1 + (i * 19) % 180) + ", Bremen",
                result,
                parcels: parcels.map(p => ({ ...p, weightKg: Math.round(p.weightKg * 10) / 10 })),
                signedBy: result === "delivered" ? people[(i * 4) % people.length] : null,
            });
        });
    });

    return {
        listClients() {
            return clients.map(c => ({ ...c }));
        },
        listStops({ from, to, clientId, page = 1 }) {
            if (clientId && !clients.some(c => c.id === clientId)) throw new Error("Unknown client: " + clientId);
            const found = stops.filter(s => s.date >= from && s.date <= to && (!clientId || s.clientId === clientId));
            return {
                stops: found.slice((page - 1) * 100, page * 100).map(s => ({ ...s, parcels: s.parcels.map(p => ({ ...p })) })),
                page,
                pageCount: Math.max(1, Math.ceil(found.length / 100)),
            };
        },
    };
}
