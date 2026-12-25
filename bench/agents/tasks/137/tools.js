(now) => {
    const names = {
        P: "punctuality",
        D: "driver_behaviour",
        O: "overcrowding",
        T: "tickets_and_fares",
        C: "cleanliness",
        A: "accessibility",
        I: "passenger_information",
    };
    // month, days, number of complaints, pattern of categories
    const months = [
        ["2026-09", 30, 131, "PTDPOCPITPDAPTOPCPDTIP"],
        ["2026-10", 31, 152, "PTDPOCPTIPDPATOPCTPDPIT"],
        ["2026-11", 30, 187, "POPDTOPCIOPTDPOAPOTPCODPTOPIO"],
        ["2026-12", 2, 9, "PODPTOPIC"],
    ];
    const lines = ["4", "11", "T2", "18", null, "27", "T1", "4", "33", "T2", "9"];
    const channels = ["app", "email", "app", "phone", "app", "counter", "email"];

    const complaints = [];
    for (const [month, days, count, pattern] of months) {
        const first = complaints.length;
        for (let i = 0; i < count; i++) {
            const day = 1 + Math.floor((i * days) / count);
            const again = i >= pattern.length && i % 13 === 5;
            complaints.push({
                id: "BK-" + (26000 + complaints.length),
                receivedOn: month + "-" + (day < 10 ? "0" : "") + day,
                channel: channels[(i * 3) % 7],
                category: names[pattern[i % pattern.length]],
                line: again ? complaints[first + i - pattern.length].line : lines[(i * 5) % 11],
                status: month < "2026-11" ? "closed" : i % 4 === 0 ? "open" : "answered",
                duplicateOf: again ? complaints[first + i - pattern.length].id : null,
            });
        }
    }

    return {
        exportComplaints({ from, to }) {
            return { complaints: complaints.filter(c => c.receivedOn >= from.slice(0, 10) && c.receivedOn <= to.slice(0, 10)) };
        },
    };
}
