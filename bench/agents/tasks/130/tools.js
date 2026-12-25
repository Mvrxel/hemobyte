(now) => {
    const trips = [
        { id: "trip_vg27", name: "Val Gardena 2027", resort: "Selva di Val Gardena, Italy", startDate: "2027-02-06", endDate: "2027-02-13", status: "full", places: 28 },
        { id: "trip_av27", name: "Aviemore Weekend", resort: "Aviemore, Scotland", startDate: "2027-03-12", endDate: "2027-03-14", status: "planning", places: 20 },
    ];

    const rows = [
        // first name, last name, email name (null: no email), status, room, ski hire, last reminder, payments [date, amount, status, method, note]
        ["Helen", "Barraclough", "helen.barraclough", "confirmed", "double", false, null, [["2026-10-02", 300, "received", "bank_transfer", "deposit"], ["2026-12-14", 845, "received", "bank_transfer", null]]],
        ["Roy", "Barraclough", "roy.barraclough", "confirmed", "double", false, null, [["2026-10-02", 300, "received", "bank_transfer", "deposit"], ["2026-12-14", 845, "received", "bank_transfer", null]]],
        ["Amit", "Desai", "amit.desai", "confirmed", "single", false, null, [["2026-10-05", 300, "received", "card", "deposit"]]],
        ["Catherine", "Moss", "cath.moss", "confirmed", "double", true, null, [["2026-10-05", 300, "received", "bank_transfer", "deposit"], ["2026-12-20", 957.5, "received", "bank_transfer", null]]],
        ["Jonathan", "Moss", "jonathan.moss", "confirmed", "double", true, "2026-12-18", [["2026-10-05", 300, "received", "bank_transfer", "deposit"]]],
        ["Pete", "Slattery", "pete.slattery", "confirmed", "quad", false, null, [["2026-10-06", 300, "received", "card", "deposit"], ["2026-11-30", 300, "received", "bank_transfer", "2nd part"]]],
        ["Gareth", "Slattery", "gareth.slattery", "confirmed", "quad", false, null, [["2026-10-06", 300, "received", "card", "deposit"], ["2027-01-04", 685, "pending", "cheque", "cheque in the post"]]],
        ["Yvonne", "Achterberg", "y.achterberg", "confirmed", "single", false, null, [["2026-10-07", 1390, "received", "bank_transfer", "paid in full"]]],
        ["Dominic", "Farrell", "dom.farrell", "confirmed", "quad", false, "2027-01-02", [["2026-10-08", 300, "received", "card", "deposit"], ["2026-12-29", 685, "failed", "card", "card declined"]]],
        ["Lorna", "Whitcombe", "lorna.whitcombe", "confirmed", "double", false, "2026-12-18", [["2026-10-09", 300, "received", "bank_transfer", "deposit"], ["2026-12-22", 500, "received", "bank_transfer", null]]],
        ["Stuart", "Whitcombe", "stuart.whitcombe", "cancelled", "double", false, null, [["2026-10-09", 300, "received", "bank_transfer", "deposit"], ["2026-11-16", -200, "received", "bank_transfer", "refund, knee injury"]]],
        ["Bethan", "Pryce", "bethan.pryce", "confirmed", "double", false, null, [["2026-10-10", 1145, "received", "bank_transfer", "paid in full"]]],
        ["Rhodri", "Pryce", "rhodri.pryce", "confirmed", "double", false, null, [["2026-10-10", 1145, "received", "bank_transfer", "paid in full"]]],
        ["Malcolm", "Tait", null, "confirmed", "single", false, null, [["2026-10-12", 300, "received", "cheque", "deposit"]]],
        ["Ingrid", "Solheim", "ingrid.solheim", "confirmed", "double", false, null, [["2026-10-12", 300, "received", "card", "deposit"], ["2027-01-03", 845, "received", "card", null]]],
        ["Keith", "Ramsbottom", "keith.ramsbottom", "confirmed", "quad", false, "2026-12-18", [["2026-10-13", 300, "received", "bank_transfer", "deposit"], ["2026-12-19", 685, "received", "bank_transfer", null]]],
        ["Nina", "Kovač", "nina.kovac", "confirmed", "quad", false, null, []],
        ["Fergus", "O'Hare", "fergus.ohare", "waiting_list", "double", false, null, []],
        ["Priyanka", "Rao", "priyanka.rao", "confirmed", "double", true, null, [["2026-10-14", 300, "received", "bank_transfer", "deposit"], ["2026-12-28", 957.5, "received", "bank_transfer", null]]],
        ["Alex", "Rao", "alex.rao", "confirmed", "double", true, "2027-01-03", [["2026-10-14", 300, "received", "bank_transfer", "deposit"], ["2026-12-28", 400, "received", "bank_transfer", "rest to follow"]]],
        ["Wendy", "Cartwright", "wendy.cartwright", "confirmed", "double", false, null, [["2026-10-15", 300, "received", "cheque", "deposit"], ["2026-12-11", 845, "received", "cheque", null]]],
        ["Dennis", "Cartwright", "dennis.cartwright", "confirmed", "double", false, null, [["2026-10-15", 300, "received", "cheque", "deposit"], ["2026-12-11", 845, "received", "cheque", null]]],
        ["Tamsin", "Boyle", "tamsin.boyle", "waiting_list", "quad", false, null, []],
        ["Marcus", "Adeleke", "marcus.adeleke", "confirmed", "quad", true, null, [["2026-10-19", 300, "received", "card", "deposit"]]],
        ["Jean", "Threlfall", null, "confirmed", "double", false, null, [["2026-10-20", 300, "received", "cheque", "deposit"], ["2026-12-08", 845, "received", "cheque", null]]],
        ["Colin", "Threlfall", null, "confirmed", "double", false, null, [["2026-10-20", 300, "received", "cheque", "deposit"], ["2026-12-08", 745, "received", "cheque", null]]],
        ["Sophie", "Lindgren", "sophie.lindgren", "confirmed", "single", false, null, [["2026-10-21", 300, "received", "card", "deposit"], ["2026-12-30", 1090, "received", "card", null]]],
        ["Harriet", "Vance", "harriet.vance", "confirmed", "double", true, null, [["2026-10-23", 300, "received", "bank_transfer", "deposit"], ["2026-12-17", 957.5, "received", "bank_transfer", null]]],
        ["Edward", "Vance", "edward.vance", "confirmed", "double", true, null, [["2026-10-23", 300, "received", "bank_transfer", "deposit"], ["2026-12-17", 900, "received", "bank_transfer", null]]],
        ["Tom", "Ashdown", "tom.ashdown", "cancelled", "quad", false, null, [["2026-10-26", 300, "received", "card", "deposit"], ["2026-12-02", -300, "received", "card", "place passed on to waiting list"]]],
        ["Olu", "Bankole", "olu.bankole", "confirmed", "quad", false, "2026-12-11", [["2026-10-27", 300, "received", "bank_transfer", "deposit"]]],
        ["Kirsty", "Ferris", "kirsty.ferris", "confirmed", "double", false, null, [["2026-12-03", 1145, "received", "bank_transfer", "paid in full, from waiting list"]]],
    ];
    const roomPrice = { single: 1390, double: 1145, quad: 985 };

    const participants = rows.map((r, i) => ({
        id: "par_" + (601 + i),
        firstName: r[0],
        lastName: r[1],
        email: r[2] === null ? null : r[2] + "@example.org",
        phone: "+44 7700 900" + (500 + i * 3),
        status: r[3],
        room: r[4],
        skiHire: r[5],
        price: roomPrice[r[4]] + (r[5] ? 112.5 : 0),
        lastReminderOn: r[6],
    }));

    const payments = [];
    rows.forEach((r, i) => {
        r[7].forEach(p => {
            payments.push({ id: "", participantId: "par_" + (601 + i), amount: p[1], status: p[2], method: p[3], date: p[0], note: p[4] });
        });
    });
    payments.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.participantId < b.participantId ? -1 : 1));
    payments.forEach((p, i) => {
        p.id = "pay_" + (2040 + i);
    });

    const check = tripId => {
        if (!trips.some(t => t.id === tripId)) throw new Error("No trip with id " + tripId);
    };
    const pageOf = (list, page, size) => ({
        items: list.slice((page - 1) * size, page * size),
        nextPage: page * size < list.length ? page + 1 : null,
    });
    let calls = 0;

    return {
        listTrips() {
            return { trips };
        },
        listParticipants({ tripId, page = 1 }) {
            check(tripId);
            const result = pageOf(tripId === "trip_vg27" ? participants : [], page, 15);
            return { participants: result.items, nextPage: result.nextPage };
        },
        listPayments({ tripId, page = 1 }) {
            check(tripId);
            const result = pageOf(tripId === "trip_vg27" ? payments : [], page, 25);
            return { payments: result.items, nextPage: result.nextPage };
        },
        sendEmail({ to, subject, body }) {
            if (!to || to.indexOf("@") === -1) throw new Error("Invalid recipient address");
            if (!subject || !body) throw new Error("Subject and body are required");
            calls++;
            if (calls === 3 || calls === 7) throw new Error("Mail server busy, message not sent. Please try again.");
            return { messageId: "mail_" + (90210 + calls) };
        },
    };
}
