(now) => {
    const days = [
        ["2026-06-01", 11], ["2026-06-02", 9], ["2026-06-03", 12], ["2026-06-04", 8], ["2026-06-05", 10],
        ["2026-06-08", 14], ["2026-06-09", 10], ["2026-06-10", 13], ["2026-06-11", 9], ["2026-06-12", 12],
        ["2026-06-15", 12], ["2026-06-16", 1],
    ];
    const departments = [
        "Libraries", "IT Services", "Housing", "Libraries", "Adult Social Care", "Highways", "IT Services", null,
        "Libraries", "Parks and Open Spaces", "Housing", "IT Services", "Registrars", "Libraries", "Adult Social Care",
        "Planning", "IT Services", "Housing", "Libraries",
    ];
    const carriers = ["Royal Mail", "DPD", "Evri", "UPS", "Royal Mail", "DHL"];
    const senders = ["Askews Books", "Lyreco", null, "Dell", "Banner Supplies", "Nottingham Rehab Supplies", "Screwfix", "Gresswell"];
    const two = n => (n < 10 ? "0" : "") + n;

    const parcels = [];
    let n = 0;
    days.forEach(([day, count], d) => {
        for (let k = 0; k < count; k++) {
            const minutes = 8 * 60 + 5 + k * 34 + (n * 7) % 20;
            const receivedAt = day + "T" + two(Math.floor(minutes / 60)) + ":" + two(minutes % 60);
            const waiting = d >= 10 || n % 23 === 5;
            parcels.push({
                id: "GI-" + (24310 + n),
                receivedAt,
                carrier: carriers[(n * 5 + d) % carriers.length],
                trackingNumber: "TN" + (730114209 + n * 48611),
                department: departments[(n * 8 + d * 3) % departments.length],
                sender: senders[(n * 3 + d) % senders.length],
                weightKg: (4 + (n * 13) % 97) / 10,
                collectedAt: waiting ? null : day + "T16:" + two(5 + (n * 11) % 50),
            });
            n++;
        }
    });

    return {
        listReceivedParcels({ from, to }) {
            return parcels.filter(p => p.receivedAt.slice(0, 10) >= from && p.receivedAt.slice(0, 10) <= to);
        },
    };
}
