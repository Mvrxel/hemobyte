(now) => {
    // name, phone, email, town, piano, interval, archived, appointments: [date, time, kind, status, charged]
    const rows = [
        ["Abbott, Lorraine", "802-555-0111", "lorraine.abbott@example.com", "Montpelier", "Yamaha U1 upright", 6, false, [
            ["2025-01-20", "09:30", "tuning", "completed", 165], ["2025-07-22", "09:30", "tuning", "completed", 165]]],
        ["Barre Congregational Church", "802-555-0124", "office@example.org", "Barre", "Baldwin L grand", 3, false, [
            ["2025-06-12", "13:00", "tuning", "completed", 190], ["2025-09-15", "13:00", "tuning", "completed", 190], ["2025-12-11", "13:00", "tuning", "completed", 190]]],
        ["Beaulieu, Marc", "802-555-0135", null, "Waterbury", "Heintzman upright", null, false, [
            ["2024-03-18", "10:00", "tuning", "completed", 160], ["2025-02-04", "11:00", "tuning", "completed", 165]]],
        ["Castellano, Rita", "802-555-0142", "rita.castellano@example.com", "Stowe", "Steinway M grand", 6, false, [
            ["2025-03-27", "14:00", "tuning", "completed", 185], ["2025-10-02", "14:00", "tuning", "completed", 185]]],
        ["Chandler Music School", "802-555-0150", "desk@example.net", "Randolph", "Kawai K-300 upright", 4, false, [
            ["2025-05-06", "08:30", "tuning", "completed", 150], ["2025-09-09", "08:30", "tuning", "completed", 150], ["2026-01-13", "08:30", "tuning", "scheduled", null]]],
        ["Desrochers, Annette", "802-555-0163", "annette.d@example.com", "Northfield", "Baldwin Acrosonic spinet", 12, false, [
            ["2023-11-08", "15:00", "tuning", "completed", 150], ["2024-11-14", "15:00", "tuning", "completed", 160], ["2025-11-13", "15:00", "tuning", "cancelled", null]]],
        ["Eastman, Doug", "802-555-0171", "doug.eastman@example.com", "Plainfield", "Kimball console", 12, true, [
            ["2022-10-05", "10:00", "tuning", "completed", 145]]],
        ["Farnsworth, Priya", "802-555-0178", "priya.f@example.net", "Montpelier", "Kawai GL-10 grand", 6, false, [
            ["2025-02-11", "16:00", "tuning", "completed", 180], ["2025-08-14", "16:00", "tuning", "completed", 180], ["2026-02-10", "16:00", "tuning", "scheduled", null]]],
        ["Gagnon, Luc", "802-555-0186", null, "Berlin", "Lesage upright", 12, false, [
            ["2025-04-16", "09:00", "tuning", "completed", 165], ["2025-10-21", "09:00", "repair", "completed", 95]]],
        ["Hathaway, Susan", "802-555-0193", "s.hathaway@example.com", "Waitsfield", "Mason & Hamlin A grand", 6, false, [
            ["2024-12-05", "13:30", "tuning", "completed", 185], ["2025-06-10", "13:30", "tuning", "completed", 185], ["2025-12-09", "13:30", "tuning", "no_show", 60]]],
        ["Huang, Wei-Lin", "802-555-0207", "weilin.huang@example.com", "Middlesex", "Yamaha C3 grand", 6, false, [
            ["2025-04-08", "10:30", "tuning", "completed", 185], ["2025-10-14", "10:30", "tuning", "completed", 185]]],
        ["Jacobs, Theo", "802-555-0215", "theo.jacobs@example.org", "Marshfield", "Wurlitzer spinet", null, false, [
            ["2025-01-28", "11:00", "tuning", "completed", 160]]],
        ["Kowalczyk, Irene", "802-555-0226", null, "Barre", "Sohmer upright", 12, false, [
            ["2024-05-22", "14:30", "tuning", "completed", 160], ["2025-05-27", "14:30", "tuning", "completed", 165]]],
        ["Lamoille Grange Hall", "802-555-0234", "grange@example.org", "Morrisville", "Story & Clark upright", 12, false, [
            ["2024-02-21", "09:00", "tuning", "completed", 160], ["2025-02-19", "09:00", "tuning", "completed", 165]]],
        ["MacLeod, Fiona", "802-555-0241", "fiona.macleod@example.com", "Calais", "Bechstein upright", 6, false, [
            ["2025-09-04", "10:00", "tuning", "completed", 170], ["2025-11-18", "10:00", "repair", "completed", 140]]],
        ["Moretti, Paul", "802-555-0252", "paul.moretti@example.net", "Barre", "Young Chang upright", 18, false, [
            ["2024-07-16", "15:30", "tuning", "completed", 160]]],
        ["Nadeau, Celeste", "802-555-0268", "celeste.nadeau@example.com", "Hardwick", "Yamaha P22 upright", 12, false, [
            ["2025-03-11", "09:30", "tuning", "completed", 165]]],
        ["Okafor, Grace", "802-555-0273", "grace.okafor@example.com", "Montpelier", "Essex upright", 6, false, [
            ["2025-12-02", "17:00", "appraisal", "completed", 80], ["2026-01-20", "17:00", "tuning", "scheduled", null]]],
        ["Perrault, Jean", "802-555-0280", null, "Williamstown", "Kohler & Campbell console", null, false, [
            ["2024-06-25", "13:00", "tuning", "completed", 160], ["2025-08-19", "13:00", "tuning", "completed", 165]]],
        ["Pike Hollow Inn", "802-555-0299", "stay@example.com", "Warren", "Steinway upright", 3, false, [
            ["2025-07-08", "08:00", "tuning", "completed", 165], ["2025-10-09", "08:00", "tuning", "completed", 165]]],
        ["Quimby, Harold", "802-555-0304", null, "Cabot", "Ivers & Pond upright", 24, false, [
            ["2024-04-10", "11:30", "tuning", "completed", 160]]],
        ["Rosen, Miriam", "802-555-0316", "miriam.rosen@example.org", "Montpelier", "Steinway O grand", 6, false, [
            ["2025-01-15", "10:00", "tuning", "completed", 185], ["2025-07-17", "10:00", "tuning", "completed", 185], ["2026-01-08", "10:00", "tuning", "scheduled", null]]],
        ["Sandoval, Luis", "802-555-0327", "luis.sandoval@example.com", "Waterbury", "Everett studio", null, true, [
            ["2023-08-30", "16:00", "tuning", "completed", 150]]],
        ["Stannard, Beth", "802-555-0333", "beth.stannard@example.com", "Danville", "Baldwin R grand", 12, false, [
            ["2024-09-24", "14:00", "tuning", "completed", 180], ["2025-09-30", "14:00", "tuning", "completed", 185]]],
        ["Tremblay, Odette", "802-555-0345", null, "Barre", "Willis upright", null, false, [
            ["2023-12-06", "10:30", "tuning", "completed", 150]]],
        ["Union Elementary", "802-555-0352", "music@example.net", "Montpelier", "Yamaha P22 upright", 6, false, [
            ["2025-02-26", "15:00", "tuning", "completed", 160], ["2025-08-26", "15:00", "tuning", "completed", 160]]],
        ["Vance, Rebecca", "802-555-0361", "rebecca.vance@example.com", "Moretown", "Petrof IV grand", 12, false, [
            ["2025-01-09", "09:00", "tuning", "completed", 185], ["2026-01-07", "09:00", "tuning", "cancelled", null], ["2026-01-29", "13:00", "tuning", "scheduled", null]]],
        ["Whitcomb, Allen", "802-555-0374", "a.whitcomb@example.com", "Roxbury", "Hamilton studio", 12, false, [
            ["2025-06-18", "11:00", "tuning", "completed", 165]]],
        ["Yandow, Kim", null, "kim.yandow@example.com", "Worcester", "Samick upright", 12, false, [
            ["2025-02-13", "15:30", "tuning", "completed", 165]]],
        ["Zeller, Hannah", "802-555-0388", "hannah.zeller@example.com", "Stowe", "Boston GP-178 grand", 6, false, [
            ["2025-05-15", "12:00", "tuning", "completed", 180], ["2025-11-20", "12:00", "tuning", "completed", 180]]],
    ];
    const clients = [];
    const appointments = [];
    rows.forEach((r, i) => {
        const id = "cl_" + (210 + i * 7);
        clients.push({ id, name: r[0], phone: r[1], email: r[2], town: r[3], piano: r[4], tuningIntervalMonths: r[5], archived: r[6] });
        r[7].forEach((a, k) => {
            appointments.push({ id: "ap_" + (1040 + i * 10 + k), clientId: id, date: a[0], startTime: a[1], kind: a[2], status: a[3], charged: a[4] });
        });
    });
    const at = a => a.date + "T" + a.startTime;
    appointments.sort((a, b) => (at(a) < at(b) ? -1 : at(a) > at(b) ? 1 : 0));

    return {
        listClients({ page = 1, includeArchived = false }) {
            const found = clients.filter(c => includeArchived || !c.archived);
            return { clients: found.slice((page - 1) * 25, page * 25), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        listAppointments({ clientId, from, to }) {
            if (clientId && !clients.some(c => c.id === clientId)) throw new Error("Client not found: " + clientId);
            return {
                appointments: appointments.filter(a => (!clientId || a.clientId === clientId) && (!from || a.date >= from) && (!to || a.date <= to)),
            };
        },
    };
}
