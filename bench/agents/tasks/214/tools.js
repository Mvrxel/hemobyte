(now) => {
    const months = [["2026-06", 30], ["2026-07", 31], ["2026-08", 31], ["2026-09", 30], ["2026-10", 31], ["2026-11", 30]];
    const closings = {
        "2026-07-01": "Canada Day",
        "2026-08-03": "Natal Day",
        "2026-09-07": "Labour Day",
        "2026-10-12": "Thanksgiving",
        "2026-11-11": "Remembrance Day",
        "2026-11-17": "Burst pipe",
        "2026-11-18": "Burst pipe",
    };
    const notes = {
        "2026-07-18": "Street festival",
        "2026-09-26": "Card terminal down until 11",
        "2026-10-31": "Halloween, closed at 15:00",
        "2026-11-04": "Snow",
    };
    // 1 June 2026 is a Monday.
    const usual = [668, 604, 641, 742, 915, 1186, 978];

    const reports = {};
    let i = 0;
    months.forEach(([month, length]) => {
        const days = [];
        for (let day = 1; day <= length; day++) {
            const date = month + "-" + (day < 10 ? "0" + day : day);
            const closed = closings[date] !== undefined;
            // Working in cents keeps the sums exact.
            const cents = closed ? 0 : usual[i % 7] * 100 + ((i * 53) % 97 - 48) * 215 + (i % 13) * 45;
            const cash = Math.round(cents * (18 + (i * 5) % 9) / 100 / 5) * 5;
            days.push({
                date,
                closed,
                takings: cents / 100,
                cash: cash / 100,
                card: (cents - cash) / 100,
                cardTips: Math.round((cents - cash) * 0.07) / 100,
                receipts: Math.round(cents / 1140),
                note: closings[date] || notes[date] || null,
            });
            i++;
        }
        reports[month] = days;
    });

    return {
        getMonthReport({ month }) {
            if (!reports[month]) throw new Error("No reports for month: " + month);
            return { month, currency: "CAD", days: reports[month].map(d => ({ ...d })) };
        },
    };
}
