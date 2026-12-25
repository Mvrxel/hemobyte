(now) => {
    const members = [
        { id: "m-014", name: "Helen Trewin", office: "Commodore", email: "helen.trewin@porthlowensc.example", phone: "01326 555 0110", termStart: "2023-03-24", termEnd: null },
        { id: "m-022", name: "David Pascoe", office: "Vice Commodore", email: "david.pascoe@porthlowensc.example", phone: "01326 555 0127", termStart: "2024-03-22", termEnd: null },
        { id: "m-031", name: "Sunita Rao", office: "Treasurer", email: "sunita.rao@porthlowensc.example", phone: null, termStart: "2023-03-24", termEnd: null },
        { id: "m-035", name: "Graham Nance", office: "Secretary", email: "graham.nance@porthlowensc.example", phone: "01326 555 0133", termStart: "2023-03-24", termEnd: null },
        { id: "m-040", name: "Barbara Ellis", office: "Social Secretary", email: "b.ellis@porthlowensc.example", phone: "01326 555 0141", termStart: "2023-03-24", termEnd: "2025-11-30" },
        { id: "m-047", name: "Morwenna Kitto", office: "Sailing Secretary", email: "morwenna.kitto@porthlowensc.example", phone: "01326 555 0156", termStart: "2025-03-28", termEnd: null },
        { id: "m-052", name: "Paul Oates", office: "Bosun", email: "paul.oates@porthlowensc.example", phone: null, termStart: "2024-03-22", termEnd: "2026-05-31" },
        { id: "m-058", name: "Carla Fenwick", office: "Membership Secretary", email: "carla.fenwick@porthlowensc.example", phone: "01326 555 0162", termStart: "2023-03-24", termEnd: "2026-03-27" },
        { id: "m-063", name: "Jess Tregear", office: "Youth Officer", email: "jess.tregear@porthlowensc.example", phone: "01326 555 0170", termStart: "2025-03-28", termEnd: null },
        { id: "m-071", name: "Owen Blight", office: "Membership Secretary", email: "owen.blight@porthlowensc.example", phone: "01326 555 0174", termStart: "2026-03-28", termEnd: null },
        { id: "m-076", name: "Ian Rosewarne", office: "Bosun", email: "ian.rosewarne@porthlowensc.example", phone: null, termStart: "2026-06-01", termEnd: null },
    ];
    const words = { P: "present", O: "online", A: "apologies", X: "absent" };
    // One letter for each member above, in the same order; a dot where the person was not in office
    const meetings = [
        ["2025-11-12", "Committee meeting November", "committee", "held", "PPPPAPPPP.."],
        ["2025-12-10", "Committee meeting December", "committee", "held", "PAPP.PPPX.."],
        ["2026-01-14", "Committee meeting January", "committee", "held", "PPPP.PPAP.."],
        ["2026-02-11", "Committee meeting February", "committee", "held", "PPOP.AXPP.."],
        ["2026-03-11", "Committee meeting March", "committee", "held", "PAPP.PPPX.."],
        ["2026-03-27", "Annual General Meeting", "general", "held", "PPPP.PAPP.."],
        ["2026-04-15", "Committee meeting April", "committee", "held", "PPPP.PX.AP."],
        ["2026-04-29", "Regatta working group", "working_group", "held", "APXA.PP.PX."],
        ["2026-05-13", "Committee meeting May", "committee", "held", "PPAP.PP.PP."],
        ["2026-06-03", "Regatta working group", "working_group", "held", "APXA.P..PXP"],
        ["2026-06-10", "Committee meeting June", "committee", "held", "PXPP.O..PPP"],
        ["2026-07-08", "Committee meeting July", "committee", "cancelled", null],
        ["2026-09-09", "Committee meeting September", "committee", "held", "PPPA.P..XPP"],
        ["2026-10-14", "Committee meeting October", "committee", "held", "OAPP.P..PPA"],
        ["2026-11-11", "Committee meeting November", "committee", "held", "PPPP.A..PPP"],
        ["2026-12-09", "Committee meeting December", "committee", "held", "PPOP.P..APP"],
        ["2027-01-13", "Committee meeting January", "committee", "planned", null],
        ["2027-02-10", "Committee meeting February", "committee", "planned", null],
        ["2027-03-26", "Annual General Meeting", "general", "planned", null],
    ].map(([date, title, kind, status, sheet]) => ({
        sheet,
        meeting: {
            id: "mtg-" + date.slice(2, 4) + date.slice(5, 7) + date.slice(8, 10),
            title,
            kind,
            date,
            startTime: kind === "general" ? "18:30" : "19:30",
            venue: kind === "working_group" ? "Boat shed" : "Clubhouse, upstairs room",
            status,
        },
    }));
    const guests = {
        "mtg-260211": [{ memberId: "m-071", name: "Owen Blight", attendedAs: "guest", status: "present", note: "Interested in taking over membership" }],
        "mtg-260513": [{ memberId: "m-076", name: "Ian Rosewarne", attendedAs: "guest", status: "present", note: "Handover from Paul" }],
        "mtg-260909": [{ memberId: null, name: "Capt. R. Hosking", attendedAs: "guest", status: "present", note: "Harbour office, moorings" }],
    };
    return {
        listCommitteeMembers() {
            return { members };
        },
        listMeetings({ year }) {
            return { meetings: meetings.map(m => m.meeting).filter(m => m.date.slice(0, 4) === String(year)) };
        },
        getAttendance({ meetingId }) {
            const found = meetings.filter(m => m.meeting.id === meetingId)[0];
            if (!found) throw new Error("No meeting with id " + meetingId);
            if (!found.sheet) throw new Error("There is no attendance sheet for " + meetingId + ": the meeting is " + found.meeting.status);
            const entries = [];
            members.forEach((m, i) => {
                const letter = found.sheet[i];
                if (letter !== ".") entries.push({ memberId: m.id, name: m.name, attendedAs: "committee", status: words[letter], note: null });
            });
            return { meetingId, recordedBy: "Graham Nance", entries: entries.concat(guests[meetingId] || []) };
        },
    };
}
