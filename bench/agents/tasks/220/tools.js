(now) => {
    const tours = [
        { id: "t26-03", title: "Whitsun Ridge Walk", startDate: "2026-05-23", endDate: "2026-05-25", leader: "Renate Aigner", registered: 8, maxParticipants: 10 },
        { id: "t26-05", title: "Youth Climbing Week", startDate: "2026-07-03", endDate: "2026-07-07", leader: "Florian Moser", registered: 14, maxParticipants: 16 },
        { id: "t26-06", title: "Summer Hut Tour", startDate: "2026-07-04", endDate: "2026-07-12", leader: "Georg Pichler", registered: 11, maxParticipants: 12 },
        { id: "t26-09", title: "Autumn Larch Weekend", startDate: "2026-10-03", endDate: "2026-10-04", leader: "Renate Aigner", registered: 5, maxParticipants: 14 },
    ];

    const huts = [
        { id: "hut_gam", name: "Gamskar Hut", altitudeM: 2105, warden: "Familie Holzer", phone: "+43 5200 41 170", email: "info@gamskar.example", openFrom: "2026-06-12", openTo: "2026-10-04", takesCards: true },
        { id: "hut_ros", name: "Rosskopf Hut", altitudeM: 2341, warden: "Maria Thaler", phone: "+43 5200 41 288", email: null, openFrom: "2026-06-19", openTo: "2026-09-27", takesCards: false },
        { id: "hut_sil", name: "Silberjoch Hut", altitudeM: 2530, warden: "Hannes Egger", phone: "+43 5200 42 306", email: "huette@silberjoch.example", openFrom: "2026-06-26", openTo: "2026-09-20", takesCards: false },
        { id: "hut_alp", name: "Gasthof Alpenrose", altitudeM: 1180, warden: null, phone: "+43 5200 43 015", email: "zimmer@alpenrose.example", openFrom: "2026-01-01", openTo: "2026-12-31", takesCards: true },
        { id: "hut_hoc", name: "Hochalm Hut", altitudeM: 2012, warden: "Familie Kranebitter", phone: "+43 5200 43 662", email: "hochalm@huetten.example", openFrom: "2026-06-05", openTo: "2026-10-11", takesCards: true },
        { id: "hut_kre", name: "Kreuzspitz Hut", altitudeM: 2478, warden: "Lukas Senn", phone: "+43 5200 44 109", email: null, openFrom: "2026-06-26", openTo: "2026-09-20", takesCards: false },
        { id: "hut_tal", name: "Talblick Hut", altitudeM: 1870, warden: "Petra Auer", phone: "+43 5200 44 731", email: "talblick@huetten.example", openFrom: "2026-05-14", openTo: "2026-10-26", takesCards: true },
    ];

    const stage = (day, date, from, to, overnightHutId, distanceKm, ascentM) => ({ day, date, from, to, overnightHutId, distanceKm, ascentM });
    const plans = {
        "t26-03": [
            stage(1, "2026-05-23", "Oberdorf", "Talblick Hut", "hut_tal", 9.2, 940),
            stage(2, "2026-05-24", "Talblick Hut", "Talblick Hut", "hut_tal", 13.5, 860),
            stage(3, "2026-05-25", "Talblick Hut", "Oberdorf", null, 8.8, 120),
        ],
        "t26-05": [
            stage(1, "2026-07-03", "Innerbach car park", "Rosskopf Hut", "hut_ros", 7.4, 1010),
            stage(2, "2026-07-04", "Rosskopf Hut", "Rosskopf Hut", "hut_ros", 4, 350),
            stage(3, "2026-07-05", "Rosskopf Hut", "Rosskopf Hut", "hut_ros", 5.1, 420),
            stage(4, "2026-07-06", "Rosskopf Hut", "Rosskopf Hut", "hut_ros", 4, 350),
            stage(5, "2026-07-07", "Rosskopf Hut", "Innerbach car park", null, 7.4, 60),
        ],
        "t26-06": [
            stage(1, "2026-07-04", "Oberdorf", "Gamskar Hut", "hut_gam", 8.9, 1120),
            stage(2, "2026-07-05", "Gamskar Hut", "Rosskopf Hut", "hut_ros", 10.3, 870),
            stage(3, "2026-07-06", "Rosskopf Hut", "Silberjoch Hut", "hut_sil", 9.6, 790),
            stage(4, "2026-07-07", "Silberjoch Hut", "Silberjoch Hut (summit day)", "hut_sil", 8.2, 910),
            stage(5, "2026-07-08", "Silberjoch Hut", "Unterau, Gasthof Alpenrose", "hut_alp", 12.7, 180),
            stage(6, "2026-07-09", "Unterau", "Hochalm Hut", "hut_hoc", 9.4, 960),
            stage(7, "2026-07-10", "Hochalm Hut", "Kreuzspitz Hut", "hut_kre", 11.8, 1040),
            stage(8, "2026-07-11", "Kreuzspitz Hut", "Talblick Hut", "hut_tal", 13.1, 430),
            stage(9, "2026-07-12", "Talblick Hut", "Oberdorf", null, 8.8, 120),
        ],
        "t26-09": [
            stage(1, "2026-10-03", "Unterau", "Hochalm Hut", "hut_hoc", 9.4, 960),
            stage(2, "2026-10-04", "Hochalm Hut", "Unterau", null, 9.4, 90),
        ],
    };

    const rows = [
        // tour, hut, night, beds, kind, status, deposit, remark
        ["t26-03", "hut_tal", "2026-05-23", 8, "dormitory", "confirmed", true, null],
        ["t26-03", "hut_tal", "2026-05-24", 8, "dormitory", "confirmed", true, null],
        ["t26-05", "hut_ros", "2026-07-03", 14, "dormitory", "confirmed", true, null],
        ["t26-05", "hut_ros", "2026-07-04", 14, "dormitory", "confirmed", true, null],
        ["t26-06", "hut_gam", "2026-07-04", 11, "dormitory", "confirmed", true, "half board"],
        ["t26-05", "hut_ros", "2026-07-05", 14, "dormitory", "confirmed", true, null],
        ["t26-06", "hut_ros", "2026-07-05", 8, "dormitory", "confirmed", false, null],
        ["t26-06", "hut_ros", "2026-07-05", 3, "dormitory", "requested", false, "asked on 2 May, for the late sign-ups"],
        ["t26-05", "hut_ros", "2026-07-06", 14, "dormitory", "confirmed", true, null],
        ["t26-06", "hut_sil", "2026-07-06", 8, "dormitory", "confirmed", false, null],
        ["t26-06", "hut_sil", "2026-07-06", 3, "room", "confirmed", false, null],
        ["t26-06", "hut_sil", "2026-07-07", 6, "dormitory", "confirmed", false, null],
        ["t26-06", "hut_sil", "2026-07-07", 5, "dormitory", "declined", false, "large group in the house"],
        ["t26-06", "hut_alp", "2026-07-08", 8, "room", "confirmed", true, "four double rooms"],
        ["t26-06", "hut_alp", "2026-07-08", 3, "room", "confirmed", true, "three-bed room"],
        ["t26-06", "hut_hoc", "2026-07-09", 12, "dormitory", "confirmed", false, null],
        ["t26-06", "hut_kre", "2026-07-10", 11, "dormitory", "cancelled", false, "booked for the wrong weekend, cancelled by us"],
        ["t26-06", "hut_kre", "2026-07-10", 11, "dormitory", "requested", false, "new request sent on 11 May"],
        ["t26-06", "hut_tal", "2026-07-11", 10, "dormitory", "confirmed", true, null],
        ["t26-09", "hut_hoc", "2026-10-03", 14, "dormitory", "requested", false, null],
    ];
    const reservations = rows.map((r, i) => ({
        id: "hr_" + (318 + i),
        tourId: r[0],
        hutId: r[1],
        night: r[2],
        beds: r[3],
        kind: r[4],
        status: r[5],
        depositPaid: r[6],
        remark: r[7],
    }));

    return {
        listTours({ year }) {
            return { tours: tours.filter(t => t.startDate.slice(0, 4) === String(year)) };
        },
        getTourPlan({ tourId }) {
            if (!plans[tourId]) throw new Error("No tour with id " + tourId);
            return { tourId, stages: plans[tourId] };
        },
        listHutReservations({ from, to }) {
            return { reservations: reservations.filter(r => r.night >= from && r.night <= to) };
        },
        getHut({ hutId }) {
            const found = huts.filter(h => h.id === hutId)[0];
            if (!found) throw new Error("No hut with id " + hutId);
            return found;
        },
    };
}
