(now) => {
    // type, client, invoice, booked on, amount, currency, status, method
    const rows = [
        ["payment", "Harcourt & Lyle LLP", "2026-037", null, 940, "GBP", "pending", "bank_transfer"],
        ["payment", "Weingut Sonnhalde", "2026-036", null, 285, "EUR", "pending", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2026-035", "2026-12-14", 1850, "USD", "completed", "wallet"],
        ["payment", "Museum für Stadtgeschichte", "2026-034", "2026-12-08", 1260, "EUR", "completed", "bank_transfer"],
        ["payment", "Alpenblick Hotels AG", "2026-033", "2026-12-02", 1420, "CHF", "completed", "bank_transfer"],
        ["payment", "Harcourt & Lyle LLP", "2026-032", "2026-11-20", 780, "GBP", "completed", "bank_transfer"],
        ["payment", "Weingut Sonnhalde", "2026-031", "2026-11-12", 340, "EUR", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2026-030", "2026-11-07", 1625, "USD", "completed", "wallet"],
        ["payment", "Editorial Marea", "2026-029", "2026-10-29", 2100, "EUR", "completed", "bank_transfer"],
        ["payment", "Alpenblick Hotels AG", "2026-028", "2026-10-15", 960, "CHF", "completed", "bank_transfer"],
        ["payment", "Prof. J. Whitcombe", "2026-027", "2026-10-04", 215.5, "GBP", "completed", "card"],
        ["payment", "Museum für Stadtgeschichte", "2026-026", "2026-09-28", 875, "EUR", "completed", "bank_transfer"],
        ["refund", "Brightleaf Labs Inc.", "2026-023", "2026-09-17", 300, "USD", "completed", "wallet"],
        ["payment", "Harcourt & Lyle LLP", "2026-025", "2026-09-10", 1130, "GBP", "completed", "bank_transfer"],
        ["payment", "Weingut Sonnhalde", "2026-024", "2026-09-03", 410, "EUR", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2026-023", "2026-08-29", 2240, "USD", "completed", "wallet"],
        ["payment", "Editorial Marea", "2026-022", "2026-08-18", 1480, "EUR", "completed", "bank_transfer"],
        ["payment", "Alpenblick Hotels AG", "2026-021", "2026-08-06", 1185, "CHF", "completed", "bank_transfer"],
        ["payment", "Studio Okonkwo", "2026-020", "2026-07-31", 520, "USD", "completed", "card"],
        ["payment", "Studio Okonkwo", "2026-020", "2026-07-30", 520, "USD", "failed", "card"],
        ["payment", "Museum für Stadtgeschichte", "2026-019", "2026-07-21", 640, "EUR", "completed", "bank_transfer"],
        ["payment", "Harcourt & Lyle LLP", "2026-018", "2026-07-09", 865, "GBP", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2026-017", "2026-06-27", 1375, "USD", "completed", "wallet"],
        ["payment", "Weingut Sonnhalde", "2026-016", "2026-06-16", 295, "EUR", "completed", "bank_transfer"],
        ["payment", "Alpenblick Hotels AG", "2026-015", "2026-06-05", 1540, "CHF", "completed", "bank_transfer"],
        ["payment", "Editorial Marea", "2026-014", "2026-05-26", 1920, "EUR", "completed", "bank_transfer"],
        ["payment", "Prof. J. Whitcombe", "2026-013", "2026-05-17", 188, "GBP", "completed", "card"],
        ["payment", "Brightleaf Labs Inc.", "2026-012", "2026-05-01", 1700, "USD", "completed", "wallet"],
        ["payment", "Museum für Stadtgeschichte", "2026-011", "2026-04-22", 1105, "EUR", "completed", "bank_transfer"],
        ["payment", "Harcourt & Lyle LLP", "2026-009", "2026-04-14", 990, "GBP", "completed", "bank_transfer"],
        ["payment", "Studio Okonkwo", "2026-010", "2026-04-06", 450, "USD", "completed", "card"],
        ["payment", "Alpenblick Hotels AG", "2026-008", "2026-03-24", 1275, "CHF", "completed", "bank_transfer"],
        ["payment", "Weingut Sonnhalde", "2026-007", "2026-03-11", 360, "EUR", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2026-006", "2026-02-28", 1490, "USD", "completed", "wallet"],
        ["payment", "Editorial Marea", "2026-005", "2026-02-19", 1650, "EUR", "completed", "bank_transfer"],
        ["payment", "Harcourt & Lyle LLP", "2026-003", "2026-02-05", 720, "GBP", "completed", "bank_transfer"],
        ["payment", "Museum für Stadtgeschichte", "2026-002", "2026-01-27", 930, "EUR", "completed", "bank_transfer"],
        ["payment", "Alpenblick Hotels AG", "2026-001", "2026-01-15", 1080, "CHF", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2025-041", "2026-01-02", 1560, "USD", "completed", "wallet"],
        ["payment", "Editorial Marea", "2025-040", "2025-12-22", 1340, "EUR", "completed", "bank_transfer"],
        ["payment", "Harcourt & Lyle LLP", "2025-039", "2025-12-16", 845, "GBP", "completed", "bank_transfer"],
        ["payment", "Weingut Sonnhalde", "2025-038", "2025-12-04", 275, "EUR", "completed", "bank_transfer"],
        ["payment", "Brightleaf Labs Inc.", "2025-037", "2025-11-28", 1430, "USD", "completed", "wallet"],
    ];
    const payments = rows.map(([type, clientName, invoiceNumber, bookedOn, amount, currency, status, method], i) => ({
        id: "pmt_" + (66120 - i * 13), type, clientName, invoiceNumber, bookedOn, amount, currency, status, method,
    }));

    // Units of each currency for one euro at the start of each month, January 2025 to December 2026.
    const perEuro = {
        USD: [1.0321, 1.0395, 1.0492, 1.0803, 1.1354, 1.1411, 1.1786, 1.1446, 1.1695, 1.1741, 1.1534, 1.1622, 1.1738, 1.1829, 1.1767, 1.1553, 1.1698, 1.1642, 1.1587, 1.1663, 1.1712, 1.1759, 1.1684, 1.1731],
        GBP: [0.8294, 0.8371, 0.8262, 0.8361, 0.8498, 0.8432, 0.8571, 0.8653, 0.8649, 0.8717, 0.8786, 0.8771, 0.8718, 0.8664, 0.8712, 0.8695, 0.8641, 0.8658, 0.8623, 0.8674, 0.8691, 0.8706, 0.8735, 0.8722],
        CHF: [0.9402, 0.9446, 0.9413, 0.9549, 0.9364, 0.9338, 0.9346, 0.9309, 0.9366, 0.9351, 0.9298, 0.9334, 0.9306, 0.9241, 0.9187, 0.9213, 0.9176, 0.9229, 0.9254, 0.9218, 0.9195, 0.9237, 0.9262, 0.9249],
    };
    const bankHolidays = ["2025-01-01", "2025-04-18", "2025-04-21", "2025-05-01", "2025-12-25", "2025-12-26", "2026-01-01", "2026-04-03", "2026-04-06", "2026-05-01", "2026-12-25", "2026-12-26"];

    // Every day of 2025 and 2026 in order. 1 January 2025 is a Wednesday.
    const lengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const calendar = [];
    [2025, 2026].forEach((year, y) => {
        lengths.forEach((length, m) => {
            for (let day = 1; day <= length; day++) {
                const weekday = (calendar.length + 3) % 7; // 0 is Sunday
                const date = year + "-" + two(m + 1) + "-" + two(day);
                calendar.push({ date, month: y * 12 + m, day, published: weekday !== 0 && weekday !== 6 && bankHolidays.indexOf(date) < 0 });
            }
        });
    });
    // 1 January 2025 is day 20089 after 1 January 1970.
    const today = Math.floor(now() / 86400000) - 20089;

    const unitsPerEuro = (currency, entry) =>
        currency === "EUR" ? 1 : perEuro[currency][entry.month] + ((entry.day * 17) % 31 - 15) * 0.0003;

    return {
        listPayments({ year, currency, status, page = 1 }) {
            const found = payments.filter(p =>
                (!year || (p.bookedOn !== null && p.bookedOn.slice(0, 4) === "" + year)) &&
                (!currency || p.currency === currency) &&
                (!status || p.status === status));
            return {
                payments: found.slice((page - 1) * 20, page * 20).map(p => ({ ...p })),
                nextPage: page * 20 < found.length ? page + 1 : null,
            };
        },
        getExchangeRate({ from, to, date }) {
            [from, to].forEach(c => {
                if (c !== "EUR" && !perEuro[c]) throw new Error("Unknown currency: " + c);
            });
            let index = calendar.findIndex(d => d.date === date);
            if (index < 0) throw new Error("No rates for this date: " + date);
            if (index > today) throw new Error("Date is in the future: " + date);
            while (index > 0 && !calendar[index].published) index--;
            const entry = calendar[index];
            const rate = Math.round(unitsPerEuro(to, entry) / unitsPerEuro(from, entry) * 1000000) / 1000000;
            return { from, to, rate, publishedOn: entry.date };
        },
    };
}
