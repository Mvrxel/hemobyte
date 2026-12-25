(now) => {
    const categories = [
        { id: "cat_sales", name: "Sales", type: "income", archived: false },
        { id: "cat_fuel", name: "Vehicle fuel", type: "expense", archived: false },
        { id: "cat_motor", name: "Motor costs", type: "expense", archived: true },
        { id: "cat_parking", name: "Parking and tolls", type: "expense", archived: false },
        { id: "cat_tools", name: "Tools and materials", type: "expense", archived: false },
        { id: "cat_hire", name: "Equipment hire", type: "expense", archived: false },
        { id: "cat_waste", name: "Waste disposal", type: "expense", archived: false },
        { id: "cat_phone", name: "Phone and internet", type: "expense", archived: false },
        { id: "cat_insurance", name: "Insurance", type: "expense", archived: false },
        { id: "cat_food", name: "Meals on the road", type: "expense", archived: false },
        { id: "cat_office", name: "Office and sundries", type: "expense", archived: false },
        { id: "cat_drawings", name: "Drawings", type: "other", archived: false },
    ];

    // bank text, recognised name, typical amount, how much it varies, usual category
    const sources = [
        ["SHELL THORNBURY 4471", "Shell", -61.4, 0.83, "cat_fuel"],
        ["FPS P HOLLOWAY GARDEN", "P Holloway", 240, 5, "cat_sales"],
        ["SCREWFIX DIR 1182 YATE", "Screwfix", -38.99, 1.5, "cat_tools"],
        ["COSTA COFFEE 43011", "Costa Coffee", -5.65, 0.1, "cat_food"],
        ["ESSO MFG ALMONDSBURY", null, -57.2, 0.71, "cat_fuel"],
        ["WICKES PATCHWAY 218", "Wickes", -44.5, 1.25, "cat_tools"],
        ["RINGGO PARKING 7730", "RingGo", -4.2, 0.1, "cat_parking"],
        ["FPS OAKFIELD SCHOOL", "Oakfield School", 385, 0, "cat_sales"],
        ["TRAVIS PERKINS 2206 BRISTOL", null, -92.16, 3.4, "cat_tools"],
        ["GREGGS 1907 YATE", "Greggs", -4.85, 0.15, "cat_food"],
        ["BP FILTON CONNECT", "BP", -64.75, 0.9, "cat_fuel"],
        ["AMZNMKTPLACE AMAZON.CO.UK", "Amazon", -21.99, 0.6, "cat_office"],
        ["TOOLSTATION 0417", "Toolstation", -27.48, 0.95, "cat_tools"],
        ["THREE.CO.UK DD", "Three", -24, 0, "cat_phone"],
        ["WESTERLEIGH TRANSFER STN", null, -36, 1, "cat_waste"],
        ["FPS M DACOSTA PATIO", "M Dacosta", 610, 10, "cat_sales"],
        ["TESCO STORES 3120", "Tesco", -31.07, 1.1, "cat_drawings"],
        ["HSS HIRE BRISTOL", "HSS Hire", -78, 1.5, "cat_hire"],
        ["SIMPLY BUSINESS INS DD", "Simply Business", -29.33, 0, "cat_insurance"],
    ];

    const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const two = n => (n < 10 ? "0" + n : "" + n);

    const transactions = [];
    let month = 11;
    let day = 7;
    for (let i = 0; i < 148; i++) {
        const [description, counterparty, amount, step, usual] = sources[(i * 7) % 19];
        const open = i < 64 ? i % 3 !== 0 : i % 4 === 1;
        transactions.push({
            id: "tx_" + (90412 - i * 3),
            accountId: "acc_business",
            date: "2026-" + two(month) + "-" + two(day),
            description,
            counterparty,
            amount: Math.round((amount + ((i * 37) % 23 - 11) * step) * 100) / 100,
            categoryId: open ? null : usual,
            note: null,
            receiptAttached: i % 6 === 2,
        });
        if (i % 20 !== 19) {
            day--;
            if (day === 0) {
                month--;
                day = monthLengths[month - 1];
            }
        }
    }

    // A returned drill bit set, and a tank for the family car.
    const returned = transactions.filter(t => t.counterparty === "Screwfix" && t.categoryId === null)[1];
    returned.description = "SCREWFIX DIR 1182 YATE REFUND";
    returned.amount = 24.99;
    const family = transactions.filter(t => t.counterparty === "Shell" && t.categoryId !== null)[0];
    family.categoryId = "cat_drawings";
    family.note = "Family car";

    const lockedUpTo = "2026-07-05";
    let updates = 0;

    return {
        listCategories() {
            return { categories: categories.map(c => ({ ...c })) };
        },
        listTransactions({ from, to, categorised, cursor }) {
            let start = 0;
            if (cursor) {
                start = transactions.findIndex(t => "after_" + t.id === cursor) + 1;
                if (start === 0) throw new Error("Unknown cursor: " + cursor);
            }
            const found = transactions.slice(start).filter(t =>
                (!from || t.date >= from) &&
                (!to || t.date <= to) &&
                (typeof categorised !== "boolean" || (t.categoryId !== null) === categorised));
            const page = found.slice(0, 40);
            return {
                transactions: page.map(t => ({ ...t })),
                nextCursor: found.length > 40 ? "after_" + page[39].id : null,
            };
        },
        updateTransaction({ transactionId, categoryId, note }) {
            updates++;
            if (updates % 9 === 4) throw new Error("Service temporarily unavailable");
            const transaction = transactions.find(t => t.id === transactionId);
            if (!transaction) throw new Error("Transaction not found: " + transactionId);
            if (transaction.date <= lockedUpTo) throw new Error("Period is locked");
            if (categoryId) {
                const category = categories.find(c => c.id === categoryId);
                if (!category) throw new Error("Category not found: " + categoryId);
                if (category.archived) throw new Error("Category is archived: " + categoryId);
            }
            if (categoryId !== undefined) transaction.categoryId = categoryId;
            if (note !== undefined) transaction.note = note;
            return { ...transaction };
        },
    };
}
