(now) => {
    const hall = { name: "Pfarrsaal St. Johann", address: "Keplerplatz 6, 1100 Wien" };
    const church = { name: "Lutherische Stadtkirche", address: "Dorotheergasse 18, 1010 Wien" };
    const school = { name: "Musikschule Favoriten", address: "Sonnwendgasse 21, 1100 Wien" };
    const events = [
        { id: "ce-611", type: "rehearsal", title: "Rehearsal", startUtc: "2026-09-22T17:30:00Z", endUtc: "2026-09-22T19:30:00Z", venue: hall, status: "confirmed", internalNote: null },
        { id: "ce-612", type: "rehearsal", title: "Rehearsal", startUtc: "2026-09-29T17:30:00Z", endUtc: "2026-09-29T19:30:00Z", venue: hall, status: "confirmed", internalNote: "Hand out Advent scores" },
        { id: "ce-613", type: "rehearsal", title: "Rehearsal", startUtc: "2026-10-06T17:30:00Z", endUtc: "2026-10-06T19:30:00Z", venue: hall, status: "confirmed", internalNote: null },
        { id: "ce-614", type: "rehearsal", title: "Rehearsal", startUtc: "2026-10-13T17:30:00Z", endUtc: "2026-10-13T19:30:00Z", venue: hall, status: "confirmed", internalNote: "Martin conducts, Eva is away" },
        { id: "ce-620", type: "committee", title: "Committee meeting", startUtc: "2026-10-14T16:00:00Z", endUtc: "2026-10-14T17:30:00Z", venue: { name: "Café Tirolerhof", address: "Führichgasse 8, 1010 Wien" }, status: "confirmed", internalNote: "Budget for the Advent concert" },
        { id: "ce-615", type: "rehearsal", title: "Rehearsal day with the brass", startUtc: "2026-10-17T08:00:00Z", endUtc: "2026-10-17T13:00:00Z", venue: church, status: "confirmed", internalNote: "Key from the parish office, Fri before 12" },
        { id: "ce-621", type: "social", title: "Dinner after the rehearsal day", startUtc: "2026-10-17T16:30:00Z", endUtc: "2026-10-17T20:00:00Z", venue: { name: "Gasthaus Wickerl", address: "Porzellangasse 24a, 1090 Wien" }, status: "confirmed", internalNote: "Table for 25" },
        { id: "ce-616", type: "rehearsal", title: "Rehearsal", startUtc: "2026-10-20T17:30:00Z", endUtc: "2026-10-20T19:30:00Z", venue: hall, status: "cancelled", internalNote: "Hall is taken for the parish elections" },
        { id: "ce-622", type: "concert", title: "Singing at the care home", startUtc: "2026-10-26T14:00:00Z", endUtc: "2026-10-26T15:00:00Z", venue: { name: "Haus Laaerberg", address: "Ada-Christen-Gasse 3, 1100 Wien" }, status: "confirmed", internalNote: "Small group only" },
        { id: "ce-617", type: "rehearsal", title: "Rehearsal", startUtc: "2026-10-27T18:30:00Z", endUtc: "2026-10-27T20:30:00Z", venue: school, status: "confirmed", internalNote: "Hall floor is being done" },
        { id: "ce-618", type: "rehearsal", title: "Rehearsal", startUtc: "2026-11-03T18:30:00Z", endUtc: "2026-11-03T20:30:00Z", venue: hall, status: "confirmed", internalNote: null },
        { id: "ce-630", type: "concert", title: "Advent concert", startUtc: "2026-12-05T18:00:00Z", endUtc: "2026-12-05T19:30:00Z", venue: church, status: "confirmed", internalNote: null },
    ].map(e => ({ id: e.id, type: e.type, title: e.title, startUtc: e.startUtc, endUtc: e.endUtc, timeZone: "Europe/Vienna", venue: e.venue, status: e.status, internalNote: e.internalNote }));
    const groups = [
        { id: "grp-20c1", name: "Donaukanal Singers: committee", memberCount: 6, canPost: true },
        { id: "grp-20c4", name: "Donaukanal Singers: everyone", memberCount: 38, canPost: true },
        { id: "grp-20d9", name: "Altos", memberCount: 11, canPost: true },
        { id: "grp-31a7", name: "Parish St. Johann news", memberCount: 412, canPost: false },
        { id: "grp-355e", name: "Family Hofer", memberCount: 7, canPost: true },
    ];
    const posted = [];
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            // No event is near midnight, so the UTC day is the local day.
            return { events: events.filter(e => e.startUtc.slice(0, 10) >= from && e.startUtc.slice(0, 10) <= to) };
        },
        listGroups() {
            return { groups };
        },
        postMessage({ groupId, text }) {
            const group = groups.filter(g => g.id === groupId)[0];
            if (!group) throw new Error("No group with id " + groupId);
            if (!group.canPost) throw new Error("Only administrators may write in " + group.name);
            if (typeof text !== "string" || text.trim() === "") throw new Error("The message is empty");
            posted.push({ groupId, text });
            return { messageId: "msg-" + (7000 + posted.length), postedAt: "2026-09-28T16:05:00Z" };
        },
    };
}
