(now) => {
    const cast = [
        { characterId: "ch-jack", characterName: "Jack Worthing", memberId: "m-104", memberName: "Daniel Osei" },
        { characterId: "ch-algernon", characterName: "Algernon Moncrieff", memberId: "m-117", memberName: "Rhys Morgan" },
        { characterId: "ch-gwendolen", characterName: "Gwendolen Fairfax", memberId: "m-121", memberName: "Amara Blake" },
        { characterId: "ch-cecily", characterName: "Cecily Cardew", memberId: "m-133", memberName: "Lucy Tan" },
        { characterId: "ch-bracknell", characterName: "Lady Bracknell", memberId: "m-102", memberName: "Margaret Doyle" },
        { characterId: "ch-prism", characterName: "Miss Prism", memberId: "m-109", memberName: "Sheila Novak" },
        { characterId: "ch-chasuble", characterName: "Dr Chasuble", memberId: "m-112", memberName: "Peter Lund" },
        { characterId: "ch-lane", characterName: "Lane", memberId: "m-126", memberName: "Colin Webb" },
        { characterId: "ch-merriman", characterName: "Merriman", memberId: "m-126", memberName: "Colin Webb" },
    ];
    const scene = (id, number, title, names) => ({ id: id, number: number, title: title, characterIds: names.map(n => "ch-" + n) });
    const scenes = [
        scene("sc-01", "1.1", "Cucumber sandwiches", ["algernon", "lane", "jack"]),
        scene("sc-02", "1.2", "The proposal", ["jack", "gwendolen", "bracknell", "algernon"]),
        scene("sc-03", "1.3", "The interview", ["jack", "bracknell"]),
        scene("sc-04", "1.4", "The country address", ["jack", "algernon", "gwendolen", "lane"]),
        scene("sc-05", "2.1", "The German lesson", ["cecily", "prism", "chasuble", "merriman"]),
        scene("sc-06", "2.2", "Algernon arrives as Ernest", ["cecily", "algernon", "merriman"]),
        scene("sc-07", "2.3", "Jack in mourning", ["jack", "prism", "chasuble", "cecily", "algernon"]),
        scene("sc-08", "2.4", "Tea for two", ["gwendolen", "cecily", "merriman"]),
        scene("sc-09", "2.5", "Muffins", ["jack", "algernon", "gwendolen", "cecily"]),
        scene("sc-10", "3.1", "Through the window", ["gwendolen", "cecily", "jack", "algernon", "merriman"]),
        scene("sc-11", "3.2", "Lady Bracknell returns", ["bracknell", "jack", "algernon", "gwendolen", "cecily", "chasuble"]),
        scene("sc-12", "3.3", "The handbag", ["prism", "bracknell", "jack", "algernon", "gwendolen", "cecily", "chasuble"]),
    ];
    const rehearsal = (id, startsAt, endsAt, venue, status, sceneNumbers, note) => ({
        id: id, startsAt: startsAt, endsAt: endsAt, venue: venue, status: status,
        sceneIds: sceneNumbers.map(n => "sc-" + (n < 10 ? "0" : "") + n), note: note,
    });
    const rehearsals = [
        rehearsal("reh-18", "2026-10-05T19:00", "2026-10-05T21:30", "Parish hall", "planned", [1, 4], null),
        rehearsal("reh-19", "2026-10-07T19:00", "2026-10-07T21:30", "Parish hall", "planned", [5, 7], null),
        rehearsal("reh-20", "2026-10-09T19:00", "2026-10-09T21:30", "Studio", "planned", [8, 9], "Bring the tea set"),
        rehearsal("reh-21", "2026-10-12T19:00", "2026-10-12T21:30", "Parish hall", "planned", [1, 2, 3], null),
        rehearsal("reh-22", "2026-10-14T19:00", "2026-10-14T21:30", "Parish hall", "planned", [5, 6], "Books down for act 2"),
        rehearsal("reh-23", "2026-10-15T19:30", "2026-10-15T21:30", "Studio", "cancelled", [8], "Studio is double-booked"),
        rehearsal("reh-24", "2026-10-16T19:00", "2026-10-16T21:30", "Studio", "planned", [8, 9], null),
        rehearsal("reh-25", "2026-10-18T14:00", "2026-10-18T18:00", "Parish hall", "planned", [10, 11, 12], "Whole act 3"),
        rehearsal("reh-26", "2026-10-19T19:00", "2026-10-19T21:30", "Parish hall", "planned", [2, 4], null),
        rehearsal("reh-27", "2026-10-21T19:00", "2026-10-21T21:30", "Parish hall", "planned", [6, 7], null),
        rehearsal("reh-28", "2026-10-23T19:00", "2026-10-23T21:30", "Studio", "planned", [9, 10], null),
        rehearsal("reh-29", "2026-10-25T14:00", "2026-10-25T19:00", "Parish hall", "planned", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "First full run"),
    ];
    const absence = (id, memberId, from, to, reason, enteredAt, withdrawn) => ({
        id: id, memberId: memberId, from: from, to: to, reason: reason, enteredAt: enteredAt, withdrawn: withdrawn,
    });
    const absences = [
        absence("abs-41", "m-104", "2026-10-07", "2026-10-07", "Parents' evening", "2026-09-22T20:14:00Z", false),
        absence("abs-42", "m-121", "2026-10-17", "2026-10-24", "Half-term holiday", "2026-09-20T09:02:00Z", false),
        absence("abs-43", "m-102", "2026-10-10", "2026-10-13", "Visiting my sister", "2026-09-27T17:45:00Z", false),
        absence("abs-44", "m-104", "2026-10-16", "2026-10-16", "Works dinner", "2026-09-29T12:31:00Z", true),
        absence("abs-45", "m-109", "2026-10-12", "2026-10-12", null, "2026-10-01T18:20:00Z", false),
        absence("abs-46", "m-112", "2026-10-18", "2026-10-18", "Christening", "2026-10-02T08:55:00Z", false),
        absence("abs-47", "m-133", "2026-10-15", "2026-10-15", "Dentist", "2026-10-04T21:10:00Z", false),
        absence("abs-48", "m-126", "2026-10-14", "2026-10-14", "Late shift", "2026-10-08T06:37:00Z", false),
        absence("abs-49", "m-117", "2026-10-21", "2026-10-22", "Work trip", "2026-10-08T19:26:00Z", false),
    ];
    return {
        listRehearsals({ from, to }) {
            return rehearsals.filter(r => r.startsAt.slice(0, 10) >= from.slice(0, 10) && r.startsAt.slice(0, 10) <= to.slice(0, 10));
        },
        listScenes() {
            return scenes;
        },
        getCast() {
            return cast;
        },
        listAbsences({ from, to }) {
            return absences.filter(a => a.to >= from.slice(0, 10) && a.from <= to.slice(0, 10));
        },
    };
}
