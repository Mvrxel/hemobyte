(now) => {
    const room = (id, name, building, level, seats, hasVideo) => ({ id, name, building, level, seats, hasVideo });
    const rooms = [
        room("rm-0501", "Banksia", "Harbour Street", 5, 12, true),
        room("rm-0502", "Boronia", "Harbour Street", 5, 6, true),
        room("rm-0503", "Grevillea", "Harbour Street", 5, 4, false),
        room("rm-0601", "Waratah", "Harbour Street", 6, 20, true),
        room("rm-0602", "Wattle", "Harbour Street", 6, 8, true),
        room("rm-0603", "Bottlebrush", "Harbour Street", 6, 8, false),
        room("rm-1101", "Kookaburra", "Station Road", 1, 10, true),
        room("rm-1102", "Lorikeet", "Station Road", 1, 6, false),
        room("rm-1103", "Rosella", "Station Road", 1, 16, true),
    ];
    // Per room: how full it is (out of 13), and how rare no-shows are (a higher number means fewer)
    const fill = [9, 7, 5, 6, 8, 4, 6, 5, 7];
    const noShow = [6, 4, 6, 9, 11, 4, 5, 4, 8];

    const days = ["2026-04-28", "2026-04-29", "2026-04-30"];
    for (let d = 1; d <= 31; d++) {
        const weekday = (d + 4) % 7; // 1 May is a Friday; 0 = Sunday
        if (weekday !== 0 && weekday !== 6) days.push("2026-05-" + (d < 10 ? "0" : "") + d);
    }
    days.push("2026-06-01", "2026-06-02");

    const slots = ["09:00", "10:30", "13:00", "15:00"];
    const ends = { "09:00": ["09:30", "10:00", "10:30"], "10:30": ["11:00", "11:30", "12:00"], "13:00": ["13:30", "14:00", "14:30"], "15:00": ["15:30", "16:00", "16:30"] };
    const subjects = ["Team meeting", "Project update", "Budget check-in", "Policy drafting", "Supplier call", "Interview", "Stakeholder briefing", "One-on-one", "Training", "Planning session", "Incident review"];
    const names = ["Alicia Tran", "Brett Coleman", "Chandra Wijesinghe", "Donna Rizzo", "Ewan McAllister", "Farida Aziz", "George Papadakis", "Holly Beaumont"];

    const bookings = [];
    days.forEach((day, k) => {
        slots.forEach((slot, s) => {
            rooms.forEach((r, i) => {
                if ((k * 7 + i * 5 + s * 11 + k * i * 3) % 13 >= fill[i]) return;
                const cancelled = (k * 3 + i + s * 5) % 11 === 0;
                const nobody = (k * 5 + i * 7 + s * 3) % noShow[i] === 0;
                bookings.push({
                    id: "BK-" + (48210 + bookings.length),
                    roomId: r.id,
                    subject: subjects[(k * 4 + i * 3 + s) % subjects.length],
                    bookedBy: names[(k + i * 5 + s * 3) % names.length],
                    start: day + "T" + slot + ":00+10:00",
                    end: day + "T" + ends[slot][(k + s + i) % 3] + ":00+10:00",
                    status: cancelled ? "cancelled" : "confirmed",
                    checkedInAt: cancelled || nobody ? null : day + "T" + slot.slice(0, 4) + (1 + (k + i) % 8) + ":00+10:00",
                });
            });
        });
    });
    return {
        listRooms() {
            return { rooms };
        },
        listBookings({ from, to, page = 1 }) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) throw new Error("from and to must be days in the form YYYY-MM-DD");
            const found = bookings.filter(b => b.start.slice(0, 10) >= from && b.start.slice(0, 10) <= to);
            return {
                bookings: found.slice((page - 1) * 100, page * 100),
                total: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
    };
}
