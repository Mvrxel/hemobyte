(now) => {
    const notScotland = ["GB-ENG", "GB-WLS", "GB-NIR"];
    const scotland = ["GB-SCT"];
    const northernIreland = ["GB-NIR"];
    const bank = (date, name, regions = null, substitute = false) => ({ date, name, kind: "bank_holiday", regions, substitute });
    const named = (date, name) => ({ date, name, kind: "observance", regions: null, substitute: false });

    const calendars = {
        "GB-2026": [
            bank("2026-01-01", "New Year's Day"),
            bank("2026-01-02", "2 January", scotland),
            named("2026-02-14", "Valentine's Day"),
            named("2026-03-15", "Mothering Sunday"),
            bank("2026-03-17", "St Patrick's Day", northernIreland),
            bank("2026-04-03", "Good Friday"),
            bank("2026-04-06", "Easter Monday", notScotland),
            bank("2026-05-04", "Early May bank holiday"),
            bank("2026-05-25", "Spring bank holiday"),
            named("2026-06-21", "Father's Day"),
            bank("2026-07-13", "Battle of the Boyne", northernIreland, true),
            bank("2026-08-03", "Summer bank holiday", scotland),
            bank("2026-08-31", "Summer bank holiday", notScotland),
            named("2026-10-31", "Halloween"),
            named("2026-11-05", "Bonfire Night"),
            bank("2026-11-30", "St Andrew's Day", scotland),
            named("2026-12-24", "Christmas Eve"),
            bank("2026-12-25", "Christmas Day"),
            bank("2026-12-28", "Boxing Day", null, true),
            named("2026-12-31", "New Year's Eve"),
        ],
        "GB-2027": [
            bank("2027-01-01", "New Year's Day"),
            bank("2027-01-04", "2 January", scotland, true),
            named("2027-02-14", "Valentine's Day"),
            named("2027-03-07", "Mothering Sunday"),
            bank("2027-03-17", "St Patrick's Day", northernIreland),
            bank("2027-03-26", "Good Friday"),
            bank("2027-03-29", "Easter Monday", notScotland),
            bank("2027-05-03", "Early May bank holiday"),
            bank("2027-05-31", "Spring bank holiday"),
            named("2027-06-20", "Father's Day"),
            bank("2027-07-12", "Battle of the Boyne", northernIreland),
            bank("2027-08-02", "Summer bank holiday", scotland),
            bank("2027-08-30", "Summer bank holiday", notScotland),
            named("2027-10-31", "Halloween"),
            named("2027-11-05", "Bonfire Night"),
            bank("2027-11-30", "St Andrew's Day", scotland),
            named("2027-12-24", "Christmas Eve"),
            bank("2027-12-27", "Christmas Day", null, true),
            bank("2027-12-28", "Boxing Day", null, true),
            named("2027-12-31", "New Year's Eve"),
        ],
        "IE-2026": [
            bank("2026-01-01", "New Year's Day"),
            bank("2026-02-02", "St Brigid's Day"),
            bank("2026-03-17", "St Patrick's Day"),
            bank("2026-04-06", "Easter Monday"),
            bank("2026-05-04", "May Day"),
            bank("2026-06-01", "June holiday"),
            bank("2026-08-03", "August holiday"),
            bank("2026-10-26", "October holiday"),
            bank("2026-12-25", "Christmas Day"),
            bank("2026-12-26", "St Stephen's Day"),
        ],
        "IE-2027": [
            bank("2027-01-01", "New Year's Day"),
            bank("2027-02-01", "St Brigid's Day"),
            bank("2027-03-17", "St Patrick's Day"),
            bank("2027-03-29", "Easter Monday"),
            bank("2027-05-03", "May Day"),
            bank("2027-06-07", "June holiday"),
            bank("2027-08-02", "August holiday"),
            bank("2027-10-25", "October holiday"),
            bank("2027-12-25", "Christmas Day"),
            bank("2027-12-26", "St Stephen's Day"),
        ],
    };

    return {
        listHolidays({ country, year }) {
            const holidays = calendars[country + "-" + year];
            if (!holidays) throw new Error("No calendar for " + country + " " + year);
            return { country, year, holidays: holidays.map(h => ({ ...h })) };
        },
    };
}
