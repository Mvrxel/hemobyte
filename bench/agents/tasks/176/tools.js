(now) => {
    const months = [
        "2024-12", "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
        "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01",
    ];
    const modes = ["road", "road", "rail", "road", "sea", "road", "road", "air", "road", "rail", "road"];
    const carriers = {
        road: ["Transalp Cargo", "Vermeulen Transport", "Kowalczyk Logistyka"],
        rail: ["RailCargo Nord", "Hupac Shuttle"],
        sea: ["Oceanlink Lines", "Hansa Feeder"],
        air: ["SkyFreight Europe"],
    };
    const destinations = {
        road: [["Lyon", 742], ["Milan", 655], ["Vienna", 968], ["Warsaw", 1246], ["Utrecht", 498], ["Prague", 604]],
        rail: [["Barcelona", 1388], ["Gothenburg", 1294], ["Verona", 712]],
        sea: [["Baltimore", 7120], ["Santos", 10340], ["Singapore", 15890]],
        air: [["Chicago", 7050], ["Dubai", 4880], ["Osaka", 9420]],
    };
    const weights = {
        road: i => 7400 + (i * 1370) % 14600,
        rail: i => 21500 + (i * 2210) % 16800,
        sea: i => 17800 + (i * 1930) % 8900,
        air: i => 160 + (i * 97) % 840,
    };
    const two = n => (n < 10 ? "0" : "") + n;

    const transports = [];
    for (let i = 0; i < 286; i++) {
        const m = Math.floor(i * 14 / 286);
        const mode = modes[i % modes.length];
        const [destination, distanceKm] = destinations[mode][(i * 5 + m) % destinations[mode].length];
        transports.push({
            id: "TR-" + (88120 + i),
            departedOn: months[m] + "-" + two(1 + (i * 13) % (m === 13 ? 21 : 28)),
            mode,
            carrier: carriers[mode][(i + m) % carriers[mode].length],
            origin: i % 4 === 3 ? "Mannheim" : "Karlsruhe",
            destination,
            weightKg: weights[mode](i),
            distanceKm: mode === "road" && i % 4 === 3 ? distanceKm + 62 : distanceKm,
            status: i % 17 === 8 ? "cancelled" : "completed",
        });
    }
    transports.sort((a, b) => {
        const x = a.departedOn + a.id;
        const y = b.departedOn + b.id;
        return x < y ? -1 : x > y ? 1 : 0;
    });

    const factors = {
        2024: { road: 88, rail: 19, sea: 8.4, air: 690 },
        2025: { road: 84.5, rail: 17.2, sea: 8.1, air: 674 },
    };

    return {
        listOutboundTransports({ from, to, mode, page = 1 }) {
            const found = transports.filter(t => t.departedOn >= from && t.departedOn <= to && (!mode || t.mode === mode));
            return {
                transports: found.slice((page - 1) * 100, page * 100),
                page,
                pageCount: Math.ceil(found.length / 100),
            };
        },
        getEmissionFactors({ year }) {
            const forYear = factors[year];
            if (!forYear) throw new Error("No approved emission factors for " + year);
            return ["road", "rail", "sea", "air"].map(mode => ({
                mode,
                gramsCo2ePerTonneKm: forYear[mode],
                source: "Group factor set " + year,
            }));
        },
    };
}
