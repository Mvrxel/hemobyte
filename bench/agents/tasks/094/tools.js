(now) => {
    const days = value => ({ value, unit: "days" });
    const weeks = value => ({ value, unit: "weeks" });
    const months = value => ({ value, unit: "months" });

    // supplier, description, status, started, term ends, renews, renewal months, notice, price, billing, email, cancelled on, notes
    const rows = [
        ["Adobe", "Creative Cloud for teams, 3 seats", "active", "2022-04-19", "2026-04-18", true, 12, days(30), 162.6, "month", null, null, null],
        ["Aire Valley Cleaning", "Studio cleaning, Fridays", "active", "2023-06-01", "2026-05-31", true, 12, weeks(8), 145, "month", "office@airevalleycleaning.example", null, "Ask for Denise"],
        ["Basecamp", "Project management", "active", "2021-05-03", "2026-05-02", true, 12, months(1), 1020, "year", null, null, null],
        ["Canal Mills Studios", "Studio unit 14, licence to occupy", "active", "2020-08-01", "2026-07-31", true, 12, months(3), 640, "month", "lettings@canalmills.example", null, "Deposit £1,280"],
        ["Dropbox", "Business Standard", "active", "2019-12-01", "2026-11-30", true, 12, days(30), 432, "year", null, null, null],
        ["EDF", "Electricity unit 14", "active", "2024-10-01", "2026-09-30", true, 12, months(3), 118.4, "month", "business@edf.example", null, null],
        ["Hiscox", "Professional indemnity insurance", "active", "2018-05-01", "2026-04-30", true, 12, days(14), 412.16, "year", "renewals@hiscox.example", null, null],
        ["Konica Minolta", "Copier lease and service", "active", "2021-07-01", "2026-06-30", true, 12, days(90), 187.35, "quarter", "leasing@konicaminolta.example", null, "5-year lease, now rolling yearly"],
        ["Krystal Hosting", "Old web hosting", "cancelled", "2017-05-21", "2026-05-20", false, null, days(30), 143.86, "year", null, "2026-01-19", "Site has moved"],
        ["Neopost", "Franking machine", "active", "2020-06-01", "2026-05-31", true, 12, months(3), 27.9, "month", "contracts@neopost.example", null, null],
        ["O2", "Two mobiles", "active", "2024-05-02", "2026-05-01", false, null, days(30), 46, "month", null, null, null],
        ["SafeHouse Alarms", "Alarm monitoring", "active", "2022-07-16", "2026-07-15", true, 12, months(3), 54, "quarter", "service@safehousealarms.example", null, null],
        ["Shutterstock", "Images, 50 a month", "active", "2025-03-21", "2026-03-20", true, 12, days(14), 99, "month", null, null, "Hardly used since the summer"],
        ["Virgin Media Business", "Broadband 350 Mbit", "active", "2024-05-15", "2026-05-14", true, 12, days(30), 38.5, "month", null, null, null],
        ["Water Direct", "Water cooler", "active", "2023-04-11", "2026-04-10", true, 12, months(2), 19.75, "month", "hello@waterdirect.example", null, null],
        ["Xero", "Accounting, Grow plan", "active", "2019-01-01", "2026-12-31", true, 12, months(1), 39.6, "month", null, null, null],
        ["Zoom", "Pro, 1 licence", "expired", "2022-10-08", "2025-10-07", false, null, days(30), 143.88, "year", null, null, null],
    ];
    const contracts = rows.map(([supplier, description, status, startedOn, currentTermEndsOn, autoRenews, renewalMonths, noticePeriod, price, billingPeriod, contactEmail, cancelledOn, notes], i) => ({
        id: "ctr_" + (1040 + i * 3), supplier, description, status, startedOn, currentTermEndsOn, autoRenews, renewalMonths, noticePeriod, price, billingPeriod, contactEmail, cancelledOn, notes,
    }));

    return {
        listContracts({ status }) {
            return { contracts: contracts.filter(c => !status || c.status === status).map(c => ({ ...c })) };
        },
    };
}
