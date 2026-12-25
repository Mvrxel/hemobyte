(now) => {
    const rooms = [
        { id: "room_01", name: "Aire", floor: 1, seats: 4, equipment: ["screen", "whiteboard"] },
        { id: "room_02", name: "Wharfe", floor: 1, seats: 6, equipment: ["screen", "video"] },
        { id: "room_03", name: "Nidd", floor: 1, seats: 4, equipment: [] },
        { id: "room_04", name: "Swale", floor: 2, seats: 12, equipment: ["screen", "video", "whiteboard"] },
        { id: "room_05", name: "Ure", floor: 2, seats: 3, equipment: ["phone"] },
        { id: "room_06", name: "Calder", floor: 0, seats: 20, equipment: ["screen", "video", "whiteboard", "phone"] },
        { id: "room_07", name: "Derwent", floor: 2, seats: 4, equipment: ["whiteboard"] },
    ];
    const people = {
        ruth: { name: "Ruth Ackroyd", email: "ruth.ackroyd@millgate.example" },
        callum: { name: "Callum Birch", email: "callum.birch@millgate.example" },
        aisha: { name: "Aisha Rahman", email: "aisha.rahman@millgate.example" },
        tom: { name: "Tom Sugden", email: "tom.sugden@millgate.example" },
        megan: { name: "Megan Holroyd", email: "megan.holroyd@millgate.example" },
    };
    const bookings = [
        ["room_07", "Phone interview", "ruth", "2026-04-10", "10:00", "10:30", 2, "confirmed"],
        ["room_03", "1:1 Aisha / Ruth", "ruth", "2026-04-10", "14:00", "14:30", 2, "confirmed"],

        ["room_01", "Design stand-up", "callum", "2026-04-13", "09:30", "10:00", 4, "confirmed"],
        ["room_04", "All hands prep", "megan", "2026-04-13", "10:00", "11:00", 5, "confirmed"],
        ["room_03", "1:1 Callum / Ruth", "ruth", "2026-04-13", "11:00", "11:30", 2, "confirmed"],
        ["room_02", "Marketing weekly", "aisha", "2026-04-13", "13:00", "14:00", 5, "confirmed"],
        ["room_06", "All hands", "megan", "2026-04-13", "15:00", "16:30", 19, "confirmed"],

        ["room_01", "Design stand-up", "callum", "2026-04-14", "09:30", "10:00", 4, "confirmed"],
        ["room_02", "Quarterly numbers", "tom", "2026-04-14", "10:00", "11:30", 4, "confirmed"],
        ["room_07", "Mentoring chat", "aisha", "2026-04-14", "12:00", "13:00", 2, "cancelled"],
        ["room_04", "Fairburn Foods client day", "aisha", "2026-04-14", "13:00", "16:00", 9, "confirmed"],
        ["room_01", "Supplier call Hadley Print", "tom", "2026-04-14", "14:00", "15:30", 3, "confirmed"],
        ["room_05", "Call with landlord", "megan", "2026-04-14", "16:00", "16:30", 2, "confirmed"],

        ["room_04", "First-aid training", "megan", "2026-04-15", "09:00", "12:30", 11, "confirmed"],
        ["room_01", "Design stand-up", "callum", "2026-04-15", "09:30", "10:00", 4, "confirmed"],
        ["room_02", "Website workshop", "callum", "2026-04-15", "10:00", "12:00", 6, "cancelled"],
        ["room_03", "Pension questions", "ruth", "2026-04-15", "13:30", "14:15", 3, "confirmed"],
        ["room_02", "Payroll check", "tom", "2026-04-15", "15:00", "15:45", 2, "confirmed"],

        ["room_06", "Fairburn Foods workshop", "aisha", "2026-04-16", "09:00", "17:00", 16, "confirmed"],
        ["room_01", "Design stand-up", "callum", "2026-04-16", "09:30", "10:00", 4, "confirmed"],
        ["room_05", "Interview bookkeeper", "ruth", "2026-04-16", "10:00", "11:15", 3, "confirmed"],
        ["room_01", "Interview front desk", "megan", "2026-04-16", "11:00", "12:00", 3, "confirmed"],
        ["room_04", "Budget review", "tom", "2026-04-16", "13:00", "14:30", 7, "confirmed"],
        ["room_03", "Sales catch-up", "aisha", "2026-04-16", "15:00", "16:00", 3, "no_show"],

        ["room_04", "Fire drill briefing", "megan", "2026-04-17", "09:00", "10:00", 8, "cancelled"],
        ["room_01", "Design stand-up", "callum", "2026-04-17", "09:30", "10:00", 4, "no_show"],
        ["room_05", "Interview bookkeeper", "ruth", "2026-04-17", "10:00", "10:45", 3, "confirmed"],
        ["room_02", "Website workshop", "callum", "2026-04-17", "11:00", "13:00", 6, "confirmed"],
        ["room_03", "1:1 Aisha / Ruth", "ruth", "2026-04-17", "14:00", "14:30", 2, "confirmed"],

        ["room_01", "Design stand-up", "callum", "2026-04-20", "09:30", "10:00", 4, "confirmed"],
        ["room_02", "Marketing weekly", "aisha", "2026-04-20", "13:00", "14:00", 5, "confirmed"],
        ["room_07", "Mentoring chat", "aisha", "2026-04-21", "11:00", "12:00", 2, "confirmed"],
        ["room_04", "Supplier evening", "tom", "2026-04-22", "16:00", "18:30", 10, "confirmed"],
    ].map(([roomId, title, organizer, date, start, end, attendees, status], i) => ({
        id: "bkg_" + (3301 + i),
        roomId,
        title,
        organizer: people[organizer],
        start: date + "T" + start + ":00+01:00",
        end: date + "T" + end + ":00+01:00",
        attendees,
        status,
    }));
    return {
        listRooms() {
            return { rooms };
        },
        listBookings({ from, to, roomId }) {
            if (roomId && !rooms.some(r => r.id === roomId)) throw new Error("Room not found: " + roomId);
            return {
                bookings: bookings.filter(b => {
                    const day = b.start.slice(0, 10);
                    return day >= from && day <= to && (!roomId || b.roomId === roomId);
                }),
            };
        },
    };
}
