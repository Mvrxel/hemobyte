(now) => {
    const bank = "checking";
    const box = "cash_box";

    // date, description, direction, amount, account, fundraiser, check number, entered by, voided
    const rows = [
        ["2025-04-26", "T-shirts for runners", "out", 486, bank, "Spring Fun Run", "1187", "Dana", false],
        ["2025-05-03", "Pledges and entry fees", "in", 2914.5, bank, "Spring Fun Run", null, "Dana", false],
        ["2025-05-29", "Teacher lunch", "out", 318.44, bank, null, "1190", "Dana", false],
        ["2025-06-06", "Movie Night snacks sold", "in", 143.25, box, "Movie Night", null, "Dana", false],
        ["2025-08-19", "Membership dues", "in", 1240, bank, null, null, "Dana", false],
        ["2025-08-27", "Welcome back breakfast", "out", 164.9, bank, null, "1194", "Dana", false],
        ["2025-09-09", "Membership dues", "in", 385, bank, null, null, "Dana", false],
        ["2025-09-24", "Bounce house deposit", "out", 150, bank, "Fall Carnival", "1196", "Dana", false],
        ["2025-10-08", "Prizes and tickets", "out", 212.37, bank, "Fall Carnival", "1197", "Dana", false],
        ["2025-10-11", "Bounce house balance", "out", 275, bank, "Fall Carnival", "1198", "Dana", false],
        ["2025-10-11", "Hot dogs, buns, drinks", "out", 341.18, bank, "Fall Carnival", "1199", "Dana", false],
        ["2025-10-11", "Ticket sales", "in", 1876, box, "Fall Carnival", null, "Luis", false],
        ["2025-10-11", "Food stand", "in", 904.5, box, "Fall Carnival", null, "Luis", false],
        ["2025-10-14", "Food stand", "in", 904.5, box, "Fall Carnival", null, "Dana", true],
        ["2025-10-15", "Sponsor, Kowalski Dental", "in", 250, bank, "Fall Carnival", null, "Dana", false],
        ["2025-10-31", "Bank fee", "out", 12, bank, null, null, "Dana", false],
        ["2025-11-14", "Projector rental", "out", 185, bank, "Movie Night", "1201", "Dana", false],
        ["2025-11-14", "Film license", "out", 210, bank, "Movie Night", "1202", "Dana", false],
        ["2025-11-14", "Popcorn and juice", "out", 96.42, box, "Movie Night", null, "Luis", false],
        ["2025-11-14", "Tickets and snacks", "in", 418.75, box, "Movie Night", null, "Luis", false],
        ["2025-11-21", "Sales, week one", "in", 2310.6, bank, "Book Fair", null, "Dana", false],
        ["2025-11-26", "Sales, last days", "in", 1187.35, bank, "Book Fair", null, "Dana", false],
        ["2025-12-04", "Publisher's share", "out", 2623.46, bank, "Book Fair", "1204", "Dana", false],
        ["2025-12-06", "Table rent from vendors", "in", 720, bank, "Holiday Craft Market", null, "Dana", false],
        ["2025-12-06", "Hot chocolate stand", "in", 233.5, box, "Holiday Craft Market", null, "Luis", false],
        ["2025-12-06", "Cups, cocoa, cookies", "out", 88.14, box, "Holiday Craft Market", null, "Luis", false],
        ["2025-12-09", "Custodian overtime", "out", 120, bank, "Holiday Craft Market", "1205", "Dana", false],
        ["2025-12-17", "Holiday gifts for bus drivers", "out", 140, bank, null, "1206", "Dana", false],
        ["2026-01-22", "Library shelves", "out", 1150, bank, null, "1208", "Dana", false],
        ["2026-02-06", "DJ", "out", 250, bank, "Valentine's Dance", "1209", "Dana", false],
        ["2026-02-13", "Decorations", "out", 74.6, box, "Valentine's Dance", null, "Priscilla", false],
        ["2026-02-13", "Tickets at the door", "in", 612, box, "Valentine's Dance", null, "Priscilla", false],
        ["2026-02-13", "Photo booth", "in", 135, box, "Valentine's Dance", null, "Priscilla", false],
        ["2026-02-27", "Bank fee", "out", 12, bank, null, null, "Dana", false],
        ["2026-03-10", "Field trip bus, grade 3", "out", 480, bank, null, "1211", "Dana", false],
        ["2026-04-17", "T-shirts for runners", "out", 531.25, bank, "Spring Fun Run", "1213", "Dana", false],
        ["2026-04-17", "T-shirts for runners", "out", 513.25, bank, "Spring Fun Run", "1212", "Dana", true],
        ["2026-04-25", "Water and bananas", "out", 67.8, box, "Spring Fun Run", null, "Priscilla", false],
        ["2026-04-25", "Entry fees on the day", "in", 384, box, "Spring Fun Run", null, "Priscilla", false],
        ["2026-05-08", "Pledges paid online", "in", 2976.4, bank, "Spring Fun Run", null, "Dana", false],
        ["2026-05-19", "Pledges by check", "in", 415, bank, "Spring Fun Run", null, "Dana", false],
        ["2026-05-20", "Plants from the nursery", "out", 645, bank, "Plant Sale", "1215", "Dana", false],
        ["2026-05-23", "Plants sold", "in", 987.5, box, "Plant Sale", null, "Luis", false],
        ["2026-05-28", "Unsold plants returned", "in", 81, bank, "Plant Sale", null, "Dana", false],
        ["2026-06-04", "Teacher lunch", "out", 336.05, bank, null, "1216", "Dana", false],
        ["2026-06-12", "Playground mulch", "out", 890, bank, null, "1217", "Dana", false],
    ];
    const entries = rows.map(([date, description, direction, amount, account, fundraiser, checkNumber, enteredBy, voided], i) => ({
        id: "led_" + (402 + i), date, description, direction, amount, account, fundraiser, checkNumber, enteredBy, voided,
    }));

    return {
        listLedgerEntries({ from, to, account }) {
            const found = entries.filter(e => (!from || e.date >= from) && (!to || e.date <= to) && (!account || e.account === account));
            return { entries: found.map(e => ({ ...e })) };
        },
    };
}
