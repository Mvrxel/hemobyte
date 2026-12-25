(now) => {
    const meetings = [
        { id: "mt_3107", title: "Committee: season opening", startsAt: "2026-04-09T19:30", place: "Clubhouse", chair: "Marian Lowe" },
        { id: "mt_3118", title: "Annual General Meeting 2026", startsAt: "2026-04-24T19:00", place: "Clubhouse", chair: "Marian Lowe" },
        { id: "mt_3125", title: "Team captains", startsAt: "2026-04-29T18:00", place: null, chair: "Dan Whitlock" },
        { id: "mt_3140", title: "Committee: summer events", startsAt: "2026-05-14T19:30", place: "Clubhouse", chair: "Marian Lowe" },
    ];
    const agendas = {
        mt_3118: [
            {
                savedAt: "2026-03-22T18:41:00Z", savedBy: "Marian Lowe", comment: "First draft", sentToMembersAt: null,
                text: "AGM 2026, draft\n\n19:00 Welcome (Marian Lowe)\n19:05 Minutes of last year's meeting (Peter Novak)\n19:15 Reports\n20:00 Election of the committee (Peter Novak)\n20:30 Courts 3 and 4\n21:00 Any other business",
            },
            {
                savedAt: "2026-04-01T09:12:00Z", savedBy: "Marian Lowe", comment: "Final for the mailing", sentToMembersAt: "2026-04-02T08:00:00Z",
                text: "Ashcombe Tennis Club\nAnnual General Meeting, Friday 24 April 2026, clubhouse\nDoors open at 18:30\n\n19:00 Welcome and apologies (Marian Lowe)\n19:05 Minutes of last year's meeting (Peter Novak)\n19:15 Chair's report (Marian Lowe)\n19:30 Treasurer's report (Colin Adeyemi)\n19:45 Auditors' report (Ruth Sandberg)\n19:50 Questions on the accounts\n20:00 Election of the committee (Peter Novak)\n20:20 Break\n20:35 Resurfacing of courts 3 and 4 (Dan Whitlock)\n20:55 Membership fees for 2027 (Colin Adeyemi)\n21:10 Summer party (Joan Pike)\n21:20 Any other business\n21:30 Close\n\nMotions from members must reach the committee by 17 April.",
            },
            {
                savedAt: "2026-04-14T20:03:00Z", savedBy: "Petra Lindqvist", comment: "still working on it", sentToMembersAt: null,
                text: "Ashcombe Tennis Club\nAnnual General Meeting, Friday 24 April 2026, clubhouse\nDoors open at 18:30\n\n19:00 Welcome and apologies (Marian Lowe)\n19:05 Minutes of last year's meeting (Peter Novak)\n19:15 Chair's report (Marian Lowe)\n19:30 Treasurer's report (Colin Adeyemi)\n19:45 Auditors' report (Ruth Sandberg)\n19:50 Questions on the accounts\n20:00 Membership fees for 2027 (Colin Adeyemi)\n20:15 ???\n20:35 Resurfacing of courts 3 and 4 (Dan Whitlock)",
            },
            {
                savedAt: "2026-04-15T21:27:00Z", savedBy: "Petra Lindqvist", comment: "Fees before the election, floodlights offer has arrived", sentToMembersAt: null,
                text: "ASHCOMBE TENNIS CLUB\nAnnual General Meeting, Friday 24 April 2026, clubhouse\nDoors open at 18:30, drinks at the bar\n\n19:00  Welcome and apologies (Marian Lowe)\n19:05  Minutes of last year's meeting (Peter Novak)\n19:15  Chair's Report (Marian Lowe)\n19:30  Treasurer's Report (Colin Adeyemi)\n19:45  Auditors' Report (Hamish Boyd)\n19:50  Questions on the accounts\n20:00  Membership fees for 2027 (Colin Adeyemi)\n20:15  Election of the committee (Peter Novak)\n20:35  Break\n20:50  Resurfacing of courts 3 and 4 (Dan Whitlock)\n21:10  Floodlights: offer from Brightfield Electrical (Dan Whitlock)\n21:20  Junior coaching from September (Petra Lindqvist)\n21:30  Any other business\n21:40  Close\n\nMotions from members must reach the committee by 17 April.",
            },
        ],
        mt_3107: [
            { savedAt: "2026-03-30T17:20:00Z", savedBy: "Marian Lowe", comment: null, sentToMembersAt: null, text: "19:30 Opening day, who does what\n20:15 AGM preparation (Marian Lowe)\n20:45 Keys (Dan Whitlock)" },
        ],
    };
    const versionsOf = meetingId => {
        if (!meetings.some(m => m.id === meetingId)) throw new Error("No meeting with id " + meetingId);
        return agendas[meetingId] || [];
    };
    return {
        findMeetings({ query }) {
            const words = (query || "").toLowerCase().split(" ").filter(w => w !== "");
            return { meetings: meetings.filter(m => words.every(w => m.title.toLowerCase().indexOf(w) >= 0)) };
        },
        listAgendaVersions({ meetingId }) {
            return {
                versions: versionsOf(meetingId).map(({ savedAt, savedBy, comment, sentToMembersAt }, i) => ({ version: i + 1, savedAt, savedBy, comment, sentToMembersAt })),
            };
        },
        getAgenda({ meetingId, version }) {
            const found = versionsOf(meetingId)[version - 1];
            if (!found) throw new Error("Meeting " + meetingId + " has no agenda version " + version);
            return { meetingId, version, text: found.text };
        },
    };
}
