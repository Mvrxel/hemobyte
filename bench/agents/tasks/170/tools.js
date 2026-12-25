(now) => {
    const prices = [2495, 3995, 1850, 5900, 7450, 12900, 3299, 4650, 2795];
    const countries = ["NL", "NL", "DE", "BE", "NL", "FR", "DE"];
    // Cards from outside the EEA in the payout of 3 June. The provider charged 2.9% for them.
    const foreignCards = { 14: "US", 38: "GB", 59: "CH", 80: "US", 99: "GB", 114: "US" };
    const two = n => (n < 10 ? "0" : "") + n;
    const makeTransactions = (seed, count, year, month, firstDay, foreign) => {
        const list = [];
        for (let i = 0; i < count; i++) {
            const paymentNumber = 50000 + seed * 700 + i * 3;
            // Spread over six days, in order of time.
            const minutes = Math.floor(i * 8600 / count) + (i * 13 + seed) % 40;
            const createdAt = year + "-" + two(month) + "-" + two(firstDay + Math.floor(minutes / 1440)) + "T" + two(Math.floor(minutes / 60) % 24) + ":" + two(minutes % 60) + ":" + two((i * 29) % 60) + "Z";
            const ideal = i % 5 === 2;
            const base = {
                id: "txn_" + (seed * 1000 + i),
                type: "payment",
                paymentId: "pay_" + paymentNumber,
                orderNumber: "W" + (380000 + seed * 900 + i * 4),
                method: ideal ? "ideal" : "card",
                cardCountry: ideal ? null : foreign[i] || countries[(i + seed) % 7],
            };
            if (i % 17 === 11) {
                // A refund of a payment from an earlier payout.
                const amount = -prices[(i + seed) % 9];
                list.push({ ...base, type: "refund", paymentId: "pay_" + (paymentNumber - 1400), orderNumber: "W" + (380000 + (seed - 2) * 900 + i * 4), amount, fee: 0, net: amount, createdAt });
                continue;
            }
            const amount = prices[(i * 5 + seed) % 9] * (i % 4 === 3 ? 2 : 1) + (i % 3 === 0 ? 495 : 0);
            const rate = foreign[i] ? 29 : 14;
            const fee = ideal ? 29 : Math.round(amount * rate / 1000) + 25;
            list.push({ ...base, amount, fee, net: amount - fee, createdAt });
        }
        return list;
    };
    const transactions = {
        po_77140: makeTransactions(3, 96, 2026, 5, 10, {}),
        po_77266: makeTransactions(4, 104, 2026, 5, 17, {}),
        po_77391: makeTransactions(5, 121, 2026, 5, 24, foreignCards),
    };
    const payouts = [
        ["po_77391", "2026-06-03"],
        ["po_77266", "2026-05-27"],
        ["po_77140", "2026-05-20"],
    ].map(([id, arrivalDate]) => ({
        id,
        arrivalDate,
        amount: transactions[id].reduce((sum, t) => sum + t.net, 0),
        currency: "EUR",
        status: "paid",
        transactionCount: transactions[id].length,
    }));
    return {
        listPayouts({ arrivalFrom, arrivalTo }) {
            return { payouts: payouts.filter(p => (!arrivalFrom || p.arrivalDate >= arrivalFrom) && (!arrivalTo || p.arrivalDate <= arrivalTo)) };
        },
        listPayoutTransactions({ payoutId, startingAfter }) {
            const all = transactions[payoutId];
            if (!all) throw new Error("No such payout: " + payoutId);
            let start = 0;
            if (startingAfter) {
                start = all.findIndex(t => t.id === startingAfter) + 1;
                if (start === 0) throw new Error("No such transaction in this payout: " + startingAfter);
            }
            return { transactions: all.slice(start, start + 50), hasMore: start + 50 < all.length };
        },
    };
}
