(now) => {
    const warehouses = [
        { code: "BRS2", name: "Avonmouth", city: "Bristol", active: true },
        { code: "LDS1", name: "Cross Green", city: "Leeds", active: true },
        { code: "NCL1", name: "Team Valley", city: "Gateshead", active: false },
    ];

    const item = ([sku, description, category, bin, onHand, allocated, unitCost, firstReceivedOn, lastPickedOn, lastCountedOn]) =>
        ({ sku, description, category, bin, onHand, allocated, unitCost, firstReceivedOn, lastPickedOn, lastCountedOn });

    const stock = {
        LDS1: [
            ["CAB-1015", "Twin & earth 1.5mm² 100m", "cable", "A-01-1", 142, 36, 38.40, "2021-03-02", "2026-11-18", "2026-09-14"],
            ["CAB-1025", "Twin & earth 2.5mm² 100m", "cable", "A-01-2", 118, 40, 58.90, "2021-03-02", "2026-11-18", "2026-09-14"],
            ["CAB-1060", "Twin & earth 6mm² 50m", "cable", "A-02-1", 31, 4, 71.20, "2021-03-02", "2026-11-12", "2026-09-14"],
            ["CAB-2210", "SWA 3 core 10mm² 100m drum", "cable", "A-03-1", 6, 0, 412.00, "2022-06-20", "2026-03-04", "2026-09-14"],
            ["CAB-2216", "SWA 4 core 16mm² 50m drum", "cable", "A-03-2", 9, 2, 388.50, "2022-06-20", "2026-10-29", "2026-09-14"],
            ["CAB-3301", "Fire alarm cable red 100m", "cable", "A-04-1", 44, 10, 64.75, "2021-05-17", "2026-11-16", "2026-09-14"],
            ["CAB-3340", "Fire alarm cable white 500m drum", "cable", "A-04-3", 3, 0, 298.00, "2023-01-30", "2026-02-11", "2026-09-14"],
            ["CAB-4106", "Cat6 U/UTP grey 305m box", "cable", "A-05-1", 57, 12, 82.30, "2021-08-09", "2026-11-17", "2026-09-15"],
            ["CAB-4107", "Cat6A F/FTP violet 500m drum", "cable", "A-05-3", 14, 0, 241.60, "2023-04-11", "2025-12-09", "2026-09-15"],
            ["CAB-5120", "Tri-rated 1.5mm² orange 100m", "cable", "A-06-2", 22, 0, 19.85, "2022-02-14", "2026-01-22", "2026-09-15"],
            ["LGT-0118", "LED panel 600x600 4000K", "lighting", "B-01-1", 205, 60, 21.40, "2022-09-05", "2026-11-18", "2026-09-21"],
            ["LGT-0119", "LED panel 600x600 6500K", "lighting", "B-01-2", 96, 0, 21.90, "2022-09-05", "2026-04-02", "2026-09-21"],
            ["LGT-0204", "LED downlight fire rated white", "lighting", "B-02-1", 340, 85, 9.15, "2023-02-13", "2026-11-18", "2026-09-21"],
            ["LGT-0231", "LED downlight fire rated brass", "lighting", "B-02-3", 74, 0, 11.30, "2023-02-13", "2025-10-30", "2026-09-21"],
            ["LGT-0317", "High bay 150W sensor", "lighting", "B-03-1", 26, 8, 88.00, "2023-06-26", "2026-11-10", "2026-09-21"],
            ["LGT-0322", "High bay 240W", "lighting", "B-03-2", 17, 0, 126.50, "2023-06-26", "2026-03-19", "2026-09-21"],
            ["LGT-0408", "Emergency bulkhead 3h", "lighting", "B-04-1", 63, 14, 27.60, "2021-11-22", "2026-11-13", "2026-09-22"],
            ["LGT-0415", "Exit sign ceiling blade", "lighting", "B-04-2", 38, 0, 33.10, "2021-11-22", "2026-06-24", "2026-09-22"],
            ["LGT-0502", "T5 fluorescent tube 49W (box 25)", "lighting", "B-05-1", 21, 0, 54.00, "2021-04-12", "2025-08-14", "2026-09-22"],
            ["LGT-0561", "Bollard light 800mm anthracite", "lighting", "B-05-3", 24, 0, 69.95, "2026-08-31", null, "2026-09-22"],
            ["SWG-1101", "Consumer unit 10 way RCBO", "switchgear", "C-01-1", 48, 11, 79.80, "2022-01-17", "2026-11-17", "2026-10-05"],
            ["SWG-1116", "Consumer unit 16 way dual RCD", "switchgear", "C-01-2", 19, 0, 94.20, "2022-01-17", "2026-04-27", "2026-10-05"],
            ["SWG-1206", "RCBO 6A type B", "switchgear", "C-02-1", 260, 90, 14.25, "2022-01-17", "2026-11-18", "2026-10-05"],
            ["SWG-1263", "RCBO 63A type C", "switchgear", "C-02-2", 41, 0, 17.90, "2022-01-17", "2026-02-26", "2026-10-05"],
            ["SWG-2125", "MCCB 125A 3 pole", "switchgear", "C-03-1", 12, 2, 148.00, "2021-09-27", "2026-09-30", "2026-10-05"],
            ["SWG-2400", "MCCB 400A 3 pole", "switchgear", "C-03-2", 7, 0, 536.00, "2021-09-27", "2025-11-18", "2026-10-05"],
            ["SWG-3012", "Panel board 12 way 250A", "switchgear", "C-04-1", 4, 1, 612.00, "2023-10-02", "2026-10-21", "2026-10-06"],
            ["SWG-3024", "Panel board 24 way 250A", "switchgear", "C-04-2", 2, 0, 894.00, "2023-10-02", null, "2026-10-06"],
            ["SWG-3310", "Changeover switch 200A", "switchgear", "C-04-3", 3, 0, 327.40, "2024-03-18", "2026-01-15", "2026-10-06"],
            ["SWG-4007", "EV charger 7kW tethered", "switchgear", "C-05-1", 15, 6, 418.00, "2024-05-07", "2026-11-14", "2026-10-06"],
            ["SWG-4022", "EV charger 22kW socket", "switchgear", "C-05-2", 5, 0, 655.00, "2026-09-08", null, null],
            ["TLS-0110", "Multifunction tester", "tools", "D-01-1", 8, 1, 489.00, "2022-11-07", "2026-11-05", "2026-10-12"],
            ["TLS-0126", "Thermal camera entry level", "tools", "D-01-1", 4, 0, 371.25, "2023-03-20", "2026-04-14", "2026-10-12"],
            ["TLS-0233", "SDS drill bit set", "tools", "D-02-1", 52, 5, 18.60, "2021-06-14", "2026-10-30", "2026-10-12"],
            ["TLS-0308", "Cable drum jack pair", "tools", "D-02-3", 9, 0, 96.00, "2021-06-14", "2026-03-31", "2026-10-12"],
            ["HTG-0720", "Panel heater 2kW wifi", "heating", "E-01-1", 58, 22, 74.50, "2022-10-10", "2026-11-18", "2026-10-13"],
            ["HTG-0745", "Air curtain 1.5m", "heating", "E-01-3", 6, 0, 342.00, "2022-10-10", "2026-01-29", "2026-10-13"],
            ["HTG-0810", "Underfloor heating mat 10m²", "heating", "E-02-1", 13, 0, 118.00, "2023-09-18", "2026-02-19", "2026-10-13"],
            ["HTG-0902", "Fan heater 3kW industrial", "heating", "E-02-2", 16, 3, 61.00, "2022-10-10", "2026-11-11", "2026-10-13"],
            ["CTN-0150", "Cable tray 150mm galv 3m", "containment", "F-01-1", 88, 20, 13.70, "2021-03-02", "2026-11-16", "2026-10-19"],
            ["CTN-0300", "Cable tray 300mm galv 3m", "containment", "F-01-2", 64, 0, 22.45, "2021-03-02", "2026-07-08", "2026-10-19"],
            ["CTN-0455", "Cable ladder 450mm 6m", "containment", "F-02-1", 18, 0, 103.80, "2022-04-25", "2025-09-23", "2026-10-19"],
            ["CTN-0610", "Dado trunking 3 compartment 3m", "containment", "F-03-1", 47, 9, 16.20, "2021-07-19", "2026-10-22", "2026-10-19"],
            ["CTN-0702", "Floor box 4 compartment", "containment", "F-03-2", 25, 0, 38.90, "2021-07-19", "2026-02-05", "2026-10-19"],
        ].map(item),
        BRS2: [
            ["CAB-1025", "Twin & earth 2.5mm² 100m", "cable", "01-A-1", 76, 20, 58.90, "2020-10-05", "2026-11-17", "2026-08-10"],
            ["CAB-2210", "SWA 3 core 10mm² 100m drum", "cable", "01-B-1", 8, 0, 412.00, "2021-02-08", "2026-01-20", "2026-08-10"],
            ["LGT-0322", "High bay 240W", "lighting", "02-A-2", 22, 0, 126.50, "2023-07-03", "2025-12-16", "2026-08-10"],
            ["SWG-2400", "MCCB 400A 3 pole", "switchgear", "03-C-1", 3, 1, 536.00, "2021-10-11", "2026-10-08", "2026-08-11"],
            ["HTG-0720", "Panel heater 2kW wifi", "heating", "04-A-1", 35, 7, 74.50, "2022-10-17", "2026-11-18", "2026-08-11"],
        ].map(item),
        NCL1: [],
    };

    return {
        listWarehouses() {
            return warehouses;
        },
        listStock({ warehouseCode, category, page = 1 }) {
            const all = stock[warehouseCode];
            if (!all) throw new Error("Unknown warehouse code " + warehouseCode);
            const found = all.filter(i => !category || i.category === category);
            return {
                items: found.slice((page - 1) * 20, page * 20),
                totalItems: found.length,
                nextPage: page * 20 < found.length ? page + 1 : null,
            };
        },
    };
}
