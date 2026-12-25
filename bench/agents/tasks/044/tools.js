(now) => {
    const row = (id, provider, subject, category, customerNumber, status, startedOn, termEndsOn, renewalMonths, notice, monthlyCost) => ({
        id,
        provider,
        subject,
        category,
        customerNumber,
        status,
        startedOn,
        termEndsOn,
        renewsAutomatically: renewalMonths !== null,
        renewalMonths,
        noticePeriod: notice ? { count: notice[0], unit: notice[1] } : null,
        monthlyCost,
    });
    const contracts = [
        row("ctr_7k2", "Alster Versicherung", "Business liability insurance", "insurance", "AV-5530218", "active", "2021-04-17", "2027-04-16", 12, [3, "months"], 41.65),
        row("ctr_1f9", "Blitzblank Reinigung", "Cleaning, three times a week", "services", null, "active", "2023-02-01", null, null, [4, "weeks"], 386.75),
        row("ctr_4d0", "Bohnenkontor", "Coffee machine rental, reception", "equipment", "20417", "active", "2025-02-11", "2027-02-10", 12, [14, "days"], 59.0),
        row("ctr_8s3", "Brandschutz Lehmann", "Yearly check of fire extinguishers", "services", "L-0932", "active", "2022-01-01", "2027-12-31", 12, [3, "months"], 14.5),
        row("ctr_2q6", "Fernruf Mobil", "Mobile phone, old number", "telecom", "7718820", "ended", "2021-06-01", "2025-05-31", null, null, 19.99),
        row("ctr_9b5", "Funkelweb", "Website maintenance, two years", "services", null, "active", "2025-03-01", "2027-02-28", null, null, 95.2),
        row("ctr_3x1", "Hausverwaltung Sommer", "Lease of studio, two rooms and reception", "premises", "OBJ-114", "active", "2019-09-01", "2029-08-31", 60, [6, "months"], 2890.0),
        row("ctr_6m8", "KartenBlitz", "Payment terminal", "equipment", "KB-60077", "active", "2024-02-21", "2027-02-20", 12, [6, "weeks"], 17.85),
        row("ctr_5t4", "Klangrecht", "Music licence for classes", "services", "4410-22", "active", "2020-01-01", "2026-12-31", 12, [3, "months"], 33.4),
        row("ctr_0v7", "Kursplan Pro", "Booking software", "software", "studio-3391", "active", "2023-03-15", "2027-03-14", 12, [30, "days"], 79.0),
        row("ctr_7h3", "Nordnetz", "Internet and landline", "telecom", "NN-8840217", "active", "2025-02-01", "2027-01-31", 12, [1, "months"], 44.95),
        row("ctr_1c8", "Parkhaus Lindenhof", "Parking space 17", "premises", null, "active", "2022-10-01", null, null, [3, "months"], 85.0),
        row("ctr_4w2", "Postbote", "Newsletter tool", "software", "pb-20551", "cancelled", "2024-01-21", "2027-01-20", 12, [14, "days"], 24.0),
        row("ctr_8e6", "Quellfrisch", "Water dispenser", "equipment", "QF-1186", "active", "2024-06-01", "2027-05-31", 12, [3, "months"], 28.9),
        row("ctr_2n5", "Stadtstrom", "Electricity", "energy", "105 224 871", "active", "2024-10-01", "2027-09-30", 12, [6, "weeks"], 212.0),
        row("ctr_6z9", "Waschbar Textilservice", "Towels and blankets", "services", "W-771", "active", "2023-07-01", "2027-06-30", 12, [3, "months"], 134.0),
        row("ctr_3a4", "Zahlenfuchs", "Accounting software", "software", null, "active", "2022-12-21", "2026-12-20", 12, [30, "days"], 22.0),
    ];
    const events = [];
    return {
        listContracts({ status } = {}) {
            return { contracts: contracts.filter(c => !status || c.status === status) };
        },
        createCalendarEvent({ title, date, notes = null }) {
            if (!title) throw new Error("An event needs a title");
            if (String(date).length !== 10) throw new Error("Date must be YYYY-MM-DD, got " + date);
            const event = { id: "evt_" + (301 + events.length), title, date, notes };
            events.push(event);
            return event;
        },
    };
}
