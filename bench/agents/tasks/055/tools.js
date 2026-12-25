(now) => {
    const item = (id, date, category, merchant, description, amount, currency, paidWith, review = "accepted", reviewNote = null, receiptAttached = true) =>
        ({ id, date, category, merchant, description, amount, currency, paidWith, review, reviewNote, receiptAttached });

    const reports = [
        {
            id: "ER-20418",
            employee: { id: "E-30877", name: "Marloes Dijkstra", faculty: "Geosciences" },
            title: "Partner visits Nairobi and Kigali",
            tripStart: "2026-03-01",
            tripEnd: "2026-03-07",
            status: "reviewed",
            advance: { amount: 750, currency: "EUR", paidOn: "2026-02-24" },
            items: [
                item("1", "2026-02-12", "transport", "KLM", "AMS-NBO, KGL-AMS", 1084.3, "EUR", "corporate_card"),
                item("2", "2026-02-20", "visa", "Kenya eTA", "Electronic travel authorisation", 32.5, "USD", "personal_card"),
                item("3", "2026-03-01", "transport", "NS", "Utrecht Centraal - Schiphol", 11.7, "EUR", "personal_card"),
                item("4", "2026-03-01", "transport", "Jambo Taxis", "Airport to hotel", 3200, "KES", "cash"),
                item("5", "2026-03-02", "meals", "Mama Oliech", "Dinner", 2850, "KES", "cash"),
                item("6", "2026-03-03", "meals", "Talisman", "Lunch with two colleagues from UoN", 7450, "KES", "personal_card"),
                item("7", "2026-03-03", "meals", "Sarova Stanley", "Minibar", 1900, "KES", "cash", "rejected", "Minibar is not covered by the travel policy"),
                item("8", "2026-03-04", "accommodation", "Sarova Stanley", "3 nights", 58500, "KES", "corporate_card"),
                item("9", "2026-03-04", "communication", "Safaricom", "SIM card with data", 1000, "KES", "cash", "accepted", null, false),
                item("10", "2026-03-04", "transport", "Jambo Taxis", "Hotel to airport", 3500, "KES", "cash"),
                item("11", "2026-03-04", "visa", "Directorate of Immigration Rwanda", "Visa on arrival", 50, "USD", "cash"),
                item("12", "2026-03-05", "transport", "Yego Cabs", null, 18000, "RWF", "cash"),
                item("13", "2026-03-05", "event", "Impact Hub Kigali", "Workshop room and coffee, 16 people", 420000, "RWF", "personal_card"),
                item("14", "2026-03-06", "meals", "Repub Lounge", "Dinner with workshop team", 96500, "RWF", "cash"),
                item("15", "2026-03-07", "accommodation", "Hotel des Mille Collines", "3 nights, corporate card was declined", 435, "USD", "personal_card"),
                item("16", "2026-03-07", "other", "Caplaki Craft Village", "Gift basket", 25000, "RWF", "cash", "rejected", "Private purchase"),
                item("17", "2026-03-07", "transport", "Yego Cabs", "Hotel to airport", 21000, "RWF", "cash"),
                item("18", "2026-03-08", "transport", "NS", "Schiphol - Utrecht Centraal", 11.7, "EUR", "personal_card"),
            ],
        },
        {
            id: "ER-20391",
            employee: { id: "E-30877", name: "Marloes Dijkstra", faculty: "Geosciences" },
            title: "EGU programme meeting Vienna",
            tripStart: "2026-01-21",
            tripEnd: "2026-01-22",
            status: "settled",
            advance: null,
            items: [
                item("1", "2026-01-21", "transport", "ÖBB", "City Airport Train", 14.9, "EUR", "personal_card"),
                item("2", "2026-01-22", "meals", "Café Prückel", "Lunch", 23.4, "EUR", "personal_card"),
            ],
        },
    ];

    // published on, USD, GBP, KES, RWF
    const rates = [
        ["2026-02-09", 1.1812, 0.8702, 152.61, 1718.35],
        ["2026-02-10", 1.1834, 0.8711, 152.88, 1721.6],
        ["2026-02-11", 1.1805, 0.8698, 152.49, 1717.9],
        ["2026-02-12", 1.1789, 0.8705, 152.27, 1716.05],
        ["2026-02-13", 1.1776, 0.8713, 152.11, 1714.4],
        ["2026-02-16", 1.1781, 0.872, 152.18, 1715.3],
        ["2026-02-17", 1.1768, 0.8724, 152.02, 1713.55],
        ["2026-02-18", 1.1793, 0.8716, 152.35, 1717.1],
        ["2026-02-19", 1.1801, 0.8709, 152.44, 1718.25],
        ["2026-02-20", 1.1796, 0.8718, 152.39, 1717.6],
        ["2026-02-23", 1.1772, 0.8726, 152.07, 1714.15],
        ["2026-02-24", 1.1759, 0.8731, 151.9, 1712.3],
        ["2026-02-25", 1.1748, 0.8735, 151.76, 1710.8],
        ["2026-02-26", 1.1763, 0.8729, 151.96, 1713.05],
        ["2026-02-27", 1.1742, 0.8733, 151.69, 1709.95],
        ["2026-03-02", 1.1768, 0.8727, 152.02, 1713.7],
        ["2026-03-03", 1.1731, 0.8738, 151.54, 1708.4],
        ["2026-03-04", 1.1705, 0.8744, 151.21, 1704.65],
        ["2026-03-05", 1.1719, 0.874, 151.39, 1706.7],
        ["2026-03-06", 1.1753, 0.8732, 151.83, 1711.65],
        ["2026-03-09", 1.1764, 0.8729, 151.97, 1713.2],
        ["2026-03-10", 1.1747, 0.8736, 151.75, 1710.75],
        ["2026-03-11", 1.1738, 0.8739, 151.63, 1709.4],
        ["2026-03-12", 1.1756, 0.8731, 151.87, 1712.05],
        ["2026-03-13", 1.177, 0.8725, 152.05, 1714.1],
        ["2026-03-16", 1.1779, 0.8722, 152.16, 1715.4],
    ];

    return {
        getExpenseReport({ reportId }) {
            const found = reports.find(r => r.id === reportId);
            if (!found) throw new Error("Expense report " + reportId + " not found");
            return found;
        },
        getExchangeRates({ date }) {
            const earlier = rates.filter(r => r[0] <= date);
            if (earlier.length === 0 || date > "2026-03-16") throw new Error("No rates on file for " + date);
            const [publishedOn, USD, GBP, KES, RWF] = earlier[earlier.length - 1];
            return { date, publishedOn, base: "EUR", rates: { USD, GBP, KES, RWF } };
        },
    };
}
