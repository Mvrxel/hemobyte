(now) => {
    const customers = [
        ["V-318", "Bergsport Kofler", "Sporgasse 14", "8010", "Graz", [["Martina Kofler", "Owner", "+43 660 5550 118"], ["Lukas Reiter", "Shop manager", "+43 660 5550 119"]], "A", "2017-02-20"],
        ["V-342", "Outdoor Lechner", "Hauptplatz 6", "8200", "Gleisdorf", [["Johann Lechner", "Owner", "+43 660 5550 127"]], "B", "2018-09-03"],
        ["V-377", "Sporthaus Wieser", "Birkfelder Straße 21", "8160", "Weiz", [["Claudia Wieser", "Buyer", "+43 660 5550 134"], ["Office", "Accounts", "+43 660 5550 135"]], "A", "2019-11-12"],
        ["V-401", "Wanderlust Leibnitz", "Grazer Gasse 9", "8430", "Leibnitz", [["Eva Strohmaier", "Owner", "+43 660 5550 142"]], "B", "2021-03-08"],
        ["V-455", "Rad & Berg Pichler", "Annenstraße 52", "8020", "Graz", [["Stefan Pichler", "Owner", null]], "C", "2026-04-02"],
        ["V-290", "Sport Hofer", "Bahnhofstraße 3", "8700", "Leoben", [["Doris Hofer", "Buyer", "+43 660 5550 156"]], "A", "2015-06-15"],
        ["V-433", "Alpinladen Murau", "Schwarzenbergstraße 11", "8850", "Murau", [["Hannes Egger", "Owner", "+43 660 5550 163"]], "C", "2023-08-28"],
    ].map(c => ({
        id: c[0],
        name: c[1],
        address: { street: c[2], postcode: c[3], city: c[4] },
        contacts: c[5].map((p, i) => ({ id: c[0] + "-" + (i + 1), name: p[0], role: p[1], phone: p[2] })),
        priceList: c[6],
        createdOn: c[7],
    }));

    const appointments = [
        ["2026-04-20", "09:30", "10:30", "visit", "Autumn collection", "V-290", "V-290-1", "done"],
        ["2026-04-21", "11:00", "11:20", "call", "Return of 6 jackets", "V-433", "V-433-1", "done"],
        ["2026-04-22", "10:00", "11:30", "visit", "Autumn collection", "V-433", "V-433-1", "planned"],
        ["2026-04-22", "15:00", "15:30", "private", "Car service", null, null, "planned"],
        ["2026-04-23", "09:00", "10:15", "visit", "Autumn collection", "V-377", "V-377-1", "planned"],
        ["2026-04-23", "10:45", "11:45", "visit", "Autumn collection", "V-342", "V-342-1", "planned"],
        ["2026-04-23", "12:00", "13:00", "private", "Lunch with Resi", null, null, "planned"],
        ["2026-04-23", "13:15", "13:30", "call", "Delivery date for rucksacks", "V-290", "V-290-1", "planned"],
        ["2026-04-23", "13:45", "14:45", "visit", "First meeting", "V-455", "V-455-1", "planned"],
        ["2026-04-23", "15:00", "16:00", "visit", "Autumn collection", "V-318", "V-318-2", "planned"],
        ["2026-04-23", "16:45", "17:45", "visit", "Autumn collection", "V-401", "V-401-1", "cancelled"],
        ["2026-04-24", "09:00", "12:00", "private", "Paperwork", null, null, "planned"],
        ["2026-04-28", "10:00", "11:00", "visit", "Autumn collection", "V-401", "V-401-1", "planned"],
    ].map((a, i) => ({ id: "T" + (6640 + i * 3), date: a[0], start: a[1], end: a[2], kind: a[3], title: a[4], customerId: a[5], contactId: a[6], status: a[7] }));

    const orders = [
        ["V-318", "2025-04-29", "Autumn 2025", 140, 9860, "delivered"],
        ["V-377", "2025-05-06", "Autumn 2025", 96, 6215.5, "delivered"],
        ["V-342", "2025-05-07", "Autumn 2025", 38, 2480, "delivered"],
        ["V-290", "2025-05-12", "Autumn 2025", 210, 15120, "delivered"],
        ["V-401", "2025-05-14", "Autumn 2025", 44, 2955, "delivered"],
        ["V-433", "2025-05-20", "Autumn 2025", 25, 1690, "delivered"],
        ["V-318", "2025-10-13", "Spring 2026", 118, 7940, "delivered"],
        ["V-342", "2025-10-16", "Spring 2026", 41, 2612.4, "delivered"],
        ["V-377", "2025-10-21", "Spring 2026", 87, 5430, "delivered"],
        ["V-290", "2025-10-23", "Spring 2026", 185, 12875, "delivered"],
        ["V-401", "2025-11-04", "Spring 2026", 36, 2218, "delivered"],
        ["V-433", "2025-11-06", "Spring 2026", 22, 1475, "cancelled"],
        ["V-318", "2026-02-18", "Spring 2026, top-up", 24, 1586, "delivered"],
        ["V-290", "2026-03-11", "Spring 2026, top-up", 40, 2740, "confirmed"],
        ["V-377", "2026-03-24", "Spring 2026, top-up", 18, 1134, "cancelled"],
        ["V-433", "2026-04-16", "Autumn 2026", 20, 1510, "confirmed"],
    ].map((o, i) => ({ number: "A-" + (3105 + i * 8), customerId: o[0], orderedOn: o[1], season: o[2], pieces: o[3], amount: o[4], status: o[5] }));

    const invoices = [
        ["V-318", "2025-09-02", "2025-10-02", 11832, 11832],
        ["V-377", "2025-09-04", "2025-10-04", 7458.6, 7458.6],
        ["V-342", "2025-09-04", "2025-10-04", 2976, 2976],
        ["V-290", "2025-09-09", "2025-10-09", 18144, 18144],
        ["V-401", "2025-09-11", "2025-10-11", 3546, 3546],
        ["V-433", "2025-09-16", "2025-10-16", 2028, 1000],
        ["V-342", "2026-02-10", "2026-03-12", 3134.88, 1500],
        ["V-318", "2026-02-12", "2026-03-14", 9528, 9528],
        ["V-290", "2026-02-13", "2026-03-15", 15450, 15450],
        ["V-377", "2026-02-17", "2026-03-19", 6516, 6516],
        ["V-401", "2026-02-19", "2026-03-21", 2661.6, 0],
        ["V-318", "2026-03-03", "2026-04-02", 1903.2, 0],
        ["V-318", "2026-04-07", "2026-05-07", 248.4, 0],
        ["V-377", "2026-04-09", "2026-05-09", 312, 0],
    ].map((v, i) => ({ number: v[1].slice(0, 4) + "/" + (411 + i * 5), customerId: v[0], issuedOn: v[1], dueOn: v[2], total: v[3], paid: v[4] }));

    const known = id => {
        const found = customers.find(c => c.id === id);
        if (!found) throw new Error("Customer not found: " + id);
        return found;
    };

    return {
        listAppointments({ from, to }) {
            return { appointments: appointments.filter(a => a.date >= from && a.date <= to) };
        },
        getCustomer({ id }) {
            return known(id);
        },
        listOrders({ customerId, limit = 10 }) {
            known(customerId);
            return { orders: orders.filter(o => o.customerId === customerId).reverse().slice(0, limit) };
        },
        listInvoices({ customerId }) {
            known(customerId);
            return { invoices: invoices.filter(v => v.customerId === customerId).reverse() };
        },
    };
}
