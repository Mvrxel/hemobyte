(now) => {
    const customers = {
        K1008: ["Hotel De Gouden Leeuw", "Amersfoort"],
        K1013: ["Zorgcentrum Avondrust", "Hilversum"],
        K1021: ["Bakkerij Van Loon", "Utrecht"],
        K1034: ["Bedrijfsrestaurant Stadhuis", "Almere"],
        K1040: ["Eetcafé 't Sluisje", "Muiden"],
        K1052: ["Scholengroep Eemland", "Amersfoort"],
        K1066: ["Party Service Dijkstra", "Zeist"],
    };

    const rows = [
        ["T-2611", "2026-06-25", "Bram Kuipers", "K1008", "delivered", "EP 7/7"],
        ["T-2611", "2026-06-25", "Bram Kuipers", "K1052", "delivered", "EP 10/4"],
        ["T-2614", "2026-06-26", "Yusuf Demir", "K1021", "delivered", null],
        ["T-2614", "2026-06-26", "Yusuf Demir", "K1066", "delivered", "EP 9/11"],

        ["T-2619", "2026-06-29", "Bram Kuipers", "K1008", "delivered", "EP 12/10"],
        ["T-2619", "2026-06-29", "Bram Kuipers", "K1052", "delivered", "ep 8/8, side entrance"],
        ["T-2619", "2026-06-29", "Bram Kuipers", "K1040", "delivered", "EP 3/0 cellar was locked, no empties"],
        ["T-2620", "2026-06-29", "Yusuf Demir", "K1021", "delivered", "EP: 6/5"],
        ["T-2620", "2026-06-29", "Yusuf Demir", "K1066", "delivered", "Signed by Mr Dijkstra. EP 5/9"],

        ["T-2622", "2026-06-30", "Lotte Verbeek", "K1034", "delivered", "EP14/12"],
        ["T-2622", "2026-06-30", "Lotte Verbeek", "K1013", "delivered", "Left with reception"],
        ["T-2622", "2026-06-30", "Lotte Verbeek", "K1040", "failed", "Closed on Tuesdays, nobody there"],
        ["T-2623", "2026-06-30", "Bram Kuipers", "K1008", "delivered", "Dock 2/3 blocked, used the front. EP 9/9"],
        ["T-2623", "2026-06-30", "Bram Kuipers", "K1052", "delivered", "EP 10 / 7"],

        ["T-2625", "2026-07-01", "Yusuf Demir", "K1021", "delivered", "ep 7/7"],
        ["T-2625", "2026-07-01", "Yusuf Demir", "K1066", "delivered", null],
        ["T-2625", "2026-07-01", "Yusuf Demir", "K1040", "delivered", "EP 4/5"],
        ["T-2626", "2026-07-01", "Lotte Verbeek", "K1034", "delivered", "EP 11/8, 1 broken one refused"],
        ["T-2626", "2026-07-01", "Lotte Verbeek", "K1013", "delivered", "EP 6/6"],

        ["T-2628", "2026-07-02", "Bram Kuipers", "K1008", "delivered", "EP 8/6"],
        ["T-2628", "2026-07-02", "Bram Kuipers", "K1052", "delivered", "Caretaker was late, waited 20 min, ep: 12/10"],
        ["T-2629", "2026-07-02", "Sander Mulder", "K1021", "delivered", "2 crates of rolls damaged, photo taken"],
        ["T-2629", "2026-07-02", "Sander Mulder", "K1066", "delivered", "EP 7/6"],
        ["T-2629", "2026-07-02", "Sander Mulder", "K1013", "delivered", "EP 5/2"],

        ["T-2631", "2026-07-03", "Lotte Verbeek", "K1034", "delivered", "EP 13/15"],
        ["T-2631", "2026-07-03", "Lotte Verbeek", "K1040", "delivered", "Ep 2/2"],
        ["T-2632", "2026-07-03", "Sander Mulder", "K1008", "delivered", null],
        ["T-2632", "2026-07-03", "Sander Mulder", "K1052", "planned", null],
        ["T-2632", "2026-07-03", "Sander Mulder", "K1013", "planned", null],
    ];

    const stops = rows.map(([tourId, date, driver, customerId, status, remark], i) => ({
        id: "ST-" + (90417 + i),
        tourId,
        date,
        driver,
        customerId,
        customerName: customers[customerId][0],
        city: customers[customerId][1],
        status,
        remark,
    }));

    let sent = 0;

    return {
        listStops({ from, to, customerId }) {
            return stops.filter(s => s.date >= from && s.date <= to && (!customerId || s.customerId === customerId));
        },
        sendEmail({ to, subject, body }) {
            if (!to || !to.includes("@")) throw new Error("Invalid recipient address");
            if (!subject || !body) throw new Error("Subject and body must not be empty");
            sent++;
            return { messageId: "MSG-" + (55200 + sent), status: "sent" };
        },
    };
}
