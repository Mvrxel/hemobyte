(now) => {
    const firstNames = ["Isla", "Callum", "Morag", "Euan", "Priya", "Fraser", "Agnieszka", "Rory", "Kirsty", "Hamish", "Ailsa", "Omar", "Catriona", "Lewis", "Mairi", "Stuart", "Shona"];
    const lastNames = ["Drummond", "Petrie", "Sinclair", "Nowak", "Rennie", "Galbraith", "Sharma", "Kerr", "Lockhart", "Moffat", "Aitken", "Hussain", "Paterson", "Tulloch", "Weir", "Baird", "Cairns", "Dalgleish", "Ogilvie"];
    const streets = ["Gorgie Road", "Leith Walk", "Morningside Drive", "Corstorphine Road", "Easter Road", "Dalry Road", "Ferry Road", "Slateford Road", "Great Junction Street", "Queensferry Road", "Liberton Brae"];
    const companies = [null, null, "Waverley Dental Care", null, null, null, "Tynecastle Cycles", null, null, "Forth Print Studio", null, null, null];
    const districts = [11, 6, 10, 12, 7, 11, 5, 14, 6, 4, 16, 3, 9];
    const letters = ["AB", "DN", "EL", "HF", "JQ", "LP", "NS", "RT", "TW", "XY"];
    const services = ["next_day", "standard", "standard", "before_noon", "standard"];
    const two = n => (n < 10 ? "0" : "") + n;

    const parcels = [];
    for (let i = 0; i < 236; i++) {
        const district = districts[(i * 5) % districts.length];
        const minutes = 17 * 60 + 20 + i * 3;
        const day = minutes < 24 * 60 ? "2026-12-02" : "2026-12-03";
        const clock = minutes % (24 * 60);
        parcels.push({
            trackingNumber: "SX" + (418203650 + i * 70933),
            recipientName: firstNames[(i * 3) % firstNames.length] + " " + lastNames[(i * 7) % lastNames.length],
            company: companies[(i * 4) % companies.length],
            street: (1 + (i * 17) % 188) + " " + streets[(i * 6) % streets.length],
            city: "Edinburgh",
            postcode: "EH" + district + " " + (1 + i % 9) + letters[(i * 3) % letters.length],
            weightKg: (3 + (i * 29) % 240) / 10,
            service: services[i % services.length],
            arrivedAt: day + "T" + two(Math.floor(clock / 60)) + ":" + two(clock % 60) + ":00Z",
            routeCode: i % 31 === 12 ? null : "R" + two(district + 10),
            location: i % 9 === 7 ? null : "CAGE-" + two(district),
        });
    }

    const replace = (i, changes) => { parcels[i] = { ...parcels[i], ...changes }; };
    replace(58, {
        trackingNumber: "SX422314471", recipientName: "Douglas Imrie", company: null,
        street: "31 Craigs Crescent", postcode: "EH12 8HU", routeCode: "R22", location: "CAGE-12",
    });
    replace(163, {
        trackingNumber: "SX429764471", recipientName: "Mhairi Abernethy", company: "Shore Street Ceramics",
        street: "18 Constitution Street", postcode: "EH6 7BT", routeCode: "R16", location: null,
    });
    replace(204, {
        trackingNumber: "SX432674471", recipientName: "Tomasz Zielinski", company: null,
        street: "7 Bruntsfield Terrace", postcode: "EH10 4EX", routeCode: "R20", location: "CAGE-10",
    });

    const depots = { NWB: parcels, EKB: [], DND: [] };

    return {
        listDepotParcels({ depot, page = 1 }) {
            const all = depots[depot];
            if (!all) throw new Error("Unknown depot " + depot);
            return {
                parcels: all.slice((page - 1) * 100, page * 100),
                total: all.length,
                nextPage: page * 100 < all.length ? page + 1 : null,
            };
        },
    };
}
