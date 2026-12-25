(now) => {
    const placements = [
        { id: "plc_de_home_hero", site: "de", name: "Homepage hero", page: "/", format: "hero", widthPx: 1920, heightPx: 640 },
        { id: "plc_de_home_teaser_l", site: "de", name: "Homepage teaser left", page: "/", format: "teaser", widthPx: 600, heightPx: 400 },
        { id: "plc_de_home_teaser_r", site: "de", name: "Homepage teaser right", page: "/", format: "teaser", widthPx: 600, heightPx: 400 },
        { id: "plc_de_car_hero", site: "de", name: "Car insurance hero", page: "/kfz-versicherung", format: "hero", widthPx: 1920, heightPx: 480 },
        { id: "plc_de_login_banner", site: "de", name: "Customer login banner", page: "/mein-konto", format: "banner", widthPx: 1200, heightPx: 180 },
        { id: "plc_at_home_hero", site: "at", name: "Homepage hero", page: "/", format: "hero", widthPx: 1920, heightPx: 640 },
        { id: "plc_at_home_teaser_l", site: "at", name: "Homepage teaser left", page: "/", format: "teaser", widthPx: 600, heightPx: 400 },
        { id: "plc_ch_home_hero", site: "ch", name: "Homepage hero", page: "/", format: "hero", widthPx: 1920, heightPx: 640 },
    ];
    const rows = [
        ["plc_de_home_hero", "Car insurance switch season", "Petra Lindner", "2026-03-09", "2026-03-29", "confirmed", null],
        ["plc_de_home_hero", "Pension check spring", "Jan Oelmann", "2026-04-07", "2026-04-26", "confirmed", null],
        ["plc_de_home_hero", "Bike cover", "Petra Lindner", "2026-04-27", "2026-05-10", "confirmed", "Agency delivers the film on 22 April"],
        ["plc_de_home_hero", "Travel health cover", "Samira Haddad", "2026-05-11", "2026-05-17", "option", "Waiting for budget"],
        ["plc_de_home_hero", "App relaunch teaser", "Jan Oelmann", "2026-05-18", "2026-05-31", "cancelled", "Relaunch moved to autumn"],
        ["plc_de_home_hero", "Home contents summer", "Petra Lindner", "2026-05-27", "2026-06-07", "confirmed", null],
        ["plc_de_home_hero", "Travel health cover, second wave", "Samira Haddad", "2026-06-17", "2026-06-30", "confirmed", null],
        ["plc_de_home_hero", "Job starters", "Markus Thiele", "2026-07-20", "2026-08-16", "option", "Final dates by the end of May"],
        ["plc_de_home_hero", "Car insurance early birds", "Petra Lindner", "2026-09-14", "2026-10-11", "confirmed", null],
        ["plc_de_home_teaser_l", "Bike cover", "Petra Lindner", "2026-04-27", "2026-05-24", "confirmed", null],
        ["plc_de_home_teaser_l", "Refer a friend", "Markus Thiele", "2026-06-15", "2026-07-12", "confirmed", null],
        ["plc_de_home_teaser_r", "Customer magazine", "Samira Haddad", "2026-05-04", "2026-05-31", "confirmed", null],
        ["plc_de_car_hero", "Electric car tariff", "Petra Lindner", "2026-05-11", "2026-06-21", "confirmed", null],
        ["plc_de_car_hero", "Young drivers", "Markus Thiele", "2026-07-06", "2026-07-26", "option", null],
        ["plc_de_login_banner", "Paperless post", "Jan Oelmann", "2026-04-01", "2026-06-30", "confirmed", null],
        ["plc_at_home_hero", "Household insurance", "Eva Gruber", "2026-05-04", "2026-05-24", "confirmed", null],
        ["plc_at_home_hero", "Travel cover", "Eva Gruber", "2026-06-29", "2026-07-26", "confirmed", null],
        ["plc_at_home_teaser_l", "Ski helmets draw", "Eva Gruber", "2026-02-02", "2026-02-22", "confirmed", null],
        ["plc_ch_home_hero", "Supplementary insurance", "Luca Frei", "2026-05-18", "2026-06-14", "confirmed", null],
        ["plc_ch_home_hero", "Premium comparison", "Luca Frei", "2026-09-28", "2026-11-29", "option", null],
    ];
    const bookings = rows.map((r, i) => ({
        id: "bkg_" + (4180 + i * 7),
        placementId: r[0],
        campaign: r[1],
        bookedBy: r[2],
        startDate: r[3],
        endDate: r[4],
        status: r[5],
        note: r[6],
    }));
    return {
        listPlacements({ site }) {
            return { placements: placements.filter(p => !site || p.site === site) };
        },
        listBookings({ placementId, from, to }) {
            if (!placements.some(p => p.id === placementId)) throw new Error("Unknown placement: " + placementId);
            if (!from || !to || from > to) throw new Error("from and to must be dates, and from must not be after to");
            const found = bookings.filter(b => b.placementId === placementId && b.startDate <= to && b.endDate >= from);
            found.sort((a, b) => (a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0));
            return { bookings: found };
        },
    };
}
