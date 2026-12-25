(now) => {
    const groups = [
        { id: "g_72", name: "Moreno family", memberIds: ["p_501", "p_502", "p_503", "p_517", "p_520", "p_521", "p_533"], createdAt: "2019-12-24T20:11:00Z", lastMessageAt: "2026-11-10T18:52:00Z" },
        { id: "g_75", name: "Moreno cousins", memberIds: ["p_501", "p_517", "p_520", "p_533"], createdAt: "2021-07-03T09:30:00Z", lastMessageAt: "2026-10-28T21:07:00Z" },
        { id: "g_90", name: "Padel on Thursdays", memberIds: ["p_501", "p_610", "p_611", "p_612"], createdAt: "2024-02-15T16:00:00Z", lastMessageAt: "2026-11-09T12:40:00Z" },
    ];
    const rows = [
        ["p_501", "Carmen Moreno", "Madrid", "Europe/Madrid", ["23:00", "07:30"], null],
        ["p_502", "Rosario Gil", "Madrid", "Europe/Madrid", null, "Call me, I don't read messages"],
        ["p_503", "Andrés Moreno", "Madrid", "Europe/Madrid", ["22:30", "09:00"], "At the allotment"],
        ["p_517", "Lucía Moreno", "Buenos Aires", "America/Argentina/Buenos_Aires", ["06:00", "12:30"], "On nights until December 🏥"],
        ["p_520", "Diego Moreno", "Toronto", "America/Toronto", ["23:00", "08:00"], null],
        ["p_521", "Hannah Moreno", "Toronto", "America/Toronto", null, null],
        ["p_533", "Marta Moreno", "Bengaluru", "Asia/Kolkata", ["00:00", "07:00"], "Busy"],
        ["p_610", "Javi Ortega", "Madrid", "Europe/Madrid", null, null],
        ["p_611", "Nuria Sanz", null, "Europe/Madrid", ["21:00", "08:00"], "Padel!"],
        ["p_612", "Pol Ferrer", "Madrid", "Europe/Madrid", null, null],
    ];
    const profiles = rows.map(r => ({
        userId: r[0],
        name: r[1],
        isMe: r[0] === "p_501",
        city: r[2],
        timeZone: r[3],
        quietHours: r[4] ? { from: r[4][0], to: r[4][1] } : null,
        statusText: r[5],
    }));
    return {
        listGroups() {
            return { groups };
        },
        getProfile({ userId }) {
            const found = profiles.filter(p => p.userId === userId)[0];
            if (!found) throw new Error("Unknown user: " + userId);
            return found;
        },
    };
}
