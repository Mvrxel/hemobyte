(now) => {
    const greenway = "Harbour Greenway";
    const libraries = "Library Renewal";
    const rows = [
        ["CT-0912", "Site clearance, section A", greenway, "signed", "Lee Valley Groundworks", 184000, "2026-03-02", 3, "Aoife Brennan"],
        ["CT-0918", "Ecological supervision", greenway, "in_tender", null, 62000, "2026-05-05", 18, "Aoife Brennan"],
        ["CT-0921", "Path construction, section A", greenway, "in_tender", null, 1460000, "2026-06-02", 9, "Conor Hickey"],
        ["CT-0922", "Path construction, section B", greenway, "in_tender", null, 1725000, "2026-08-10", 10, "Conor Hickey"],
        ["CT-0925", "Shelving and furniture", libraries, "in_tender", null, 238000, "2026-06-15", 4, "Maeve Tobin"],
        ["CT-0927", "Footbridge at Mill Quay", greenway, "awarded", "Shannon Steelworks", 890000, "2026-05-18", 11, "Conor Hickey"],
        ["CT-0930", "Lighting and cabling", greenway, "in_tender", null, 415000, "2026-08-01", 6, "Niamh Corcoran"],
        ["CT-0931", "Public consultation events", greenway, "cancelled", null, 28000, "2026-05-11", 4, "Aoife Brennan"],
        ["CT-0934", "Signs and maps", greenway, "in_tender", null, 74000, "2026-11-02", 5, "Niamh Corcoran"],
        ["CT-0936", "Traffic counting", greenway, "in_tender", null, 39500, "2026-05-01", 24, "Aoife Brennan"],
        ["CT-0938", "Self-service kiosks", libraries, "awarded", "Bookpoint Systems", 156000, "2026-07-01", 36, "Maeve Tobin"],
        ["CT-0940", "Benches and cycle stands", greenway, "in_tender", null, 121000, "2026-09-14", 4, "Niamh Corcoran"],
        ["CT-0943", "Planting and tree care", greenway, "in_tender", null, 208000, "2027-01-11", 24, "Aoife Brennan"],
    ];
    const contracts = rows.map(([id, title, programme, status, supplier, estimatedValue, startDate, durationMonths, buyer]) =>
        ({ id, title, programme, status, supplier, estimatedValue, startDate, durationMonths, buyer }));
    const names = ["New Year's Day", "St. Brigid's Day", "St. Patrick's Day", "Easter Monday", "May Day", "June Holiday", "August Holiday", "October Holiday", "Christmas Day", "St. Stephen's Day"];
    const holidays = {
        2025: ["2025-01-01", "2025-02-03", "2025-03-17", "2025-04-21", "2025-05-05", "2025-06-02", "2025-08-04", "2025-10-27", "2025-12-25", "2025-12-26"],
        2026: ["2026-01-01", "2026-02-02", "2026-03-17", "2026-04-06", "2026-05-04", "2026-06-01", "2026-08-03", "2026-10-26", "2026-12-25", "2026-12-26"],
        2027: ["2027-01-01", "2027-02-01", "2027-03-17", "2027-03-29", "2027-05-03", "2027-06-07", "2027-08-02", "2027-10-25", "2027-12-25", "2027-12-26"],
    };
    return {
        listContracts({ programme, status }) {
            const text = (programme || "").toLowerCase();
            return { contracts: contracts.filter(c => c.programme.toLowerCase().indexOf(text) >= 0 && (!status || c.status === status)) };
        },
        listPublicHolidays({ year }) {
            if (!holidays[year]) throw new Error("No holidays available for " + year);
            return { holidays: holidays[year].map((date, i) => ({ date, name: names[i] })) };
        },
    };
}
