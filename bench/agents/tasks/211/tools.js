(now) => {
    const groups = [
        { id: "grp_1", name: "Thursday Juniors", leaders: ["Orla Byrne"], room: "Library", exerciseCount: 8 },
        { id: "grp_2", name: "Saturday Coders", leaders: ["Declan Roche", "Orla Byrne"], room: "Room 4", exerciseCount: 12 },
        { id: "grp_3", name: "Robot Workshop", leaders: ["Piotr Zielinski"], room: null, exerciseCount: 6 },
    ];
    const titles = {
        grp_1: ["Say hello", "Draw a square", "Draw a house", "Traffic light", "Count to ten", "Catch the apple", "Quiz", "My own story"],
        grp_2: ["Say hello", "Add two numbers", "Guess the number", "Times tables", "Secret message", "Shopping list", "Rock, paper, scissors", "Word count", "Hangman", "High scores", "Maze", "My own game"],
        grp_3: ["Blinking light", "Drive forward", "Turn around", "Stop at the wall", "Follow the line", "Race"],
    };
    // Each entry of the last column: month and day, time, exercise number, + for passed or - for failed.
    const rows = [
        ["grp_2", "kid_31", "Aoife", "Brennan", 2014, "2026-01-10", "active", "s.brennan@mail.example", "0110T1021:1+ 0110T1103:2+ 0117T1018:3- 0117T1031:3+ 0124T1012:4+ 0131T1025:5- 0131T1040:5- 0201T1730:5+ 0207T1009:6+ 0221T1015:7- 0221T1049:7+ 0228T1022:8+ 0314T1030:9- 0314T1052:9+"],
        ["grp_2", "kid_32", "Ben", "Casey", 2013, "2026-01-10", "active", "bencasey.dad@mail.example", "0110T1025:1+ 0110T1058:2- 0110T1109:2+ 0117T1044:3+ 0124T1036:4- 0124T1101:4+ 0131T1033:5+ 0214T1020:6+ 0221T1027:7+ 0228T1041:8- 0228T1106:8- 0307T1050:8-"],
        ["grp_2", "kid_33", "Caoimhe", "Doyle", 2012, "2026-01-10", "active", "doyle.family@mail.example", "0110T1014:1+ 0110T1026:2+ 0110T1047:3+ 0111T1512:4+ 0117T1022:5+ 0117T1055:6+ 0124T1031:7+ 0131T1019:8- 0131T1037:8+ 0207T1042:9+ 0214T1046:10+ 0228T1035:11- 0301T1120:11+ 0307T1108:12+ 0315T1647:12+"],
        ["grp_2", "kid_34", "Darragh", "Egan", 2014, "2026-01-10", "active", null, "0110T1040:1- 0110T1048:1+ 0117T1027:2+ 0124T1050:3- 0131T1044:3+ 0214T1039:4- 0214T1104:4+"],
        ["grp_2", "kid_35", "Ella", "Farrell", 2013, "2026-01-10", "active", "niamh.farrell@mail.example", "0110T1019:1+ 0110T1052:2+ 0117T1035:3+ 0124T1023:4+ 0131T1028:5+ 0207T1031:6- 0207T1048:6+ 0221T1033:7+ 0307T1024:8+ 0314T1041:9-"],
        ["grp_2", "kid_36", "Finn", "Gallagher", 2015, "2026-01-24", "active", "gallagherp@mail.example", "0124T1055:1+ 0131T1051:2- 0207T1054:2- 0207T1107:2+ 0221T1058:3-"],
        ["grp_2", "kid_37", "Grace", "Adeyemi", 2012, "2026-01-10", "active", "t.adeyemi@mail.example", "0110T1017:1+ 0110T1036:2+ 0117T1016:3+ 0118T1901:3+ 0124T1018:4+ 0131T1022:5+ 0207T1016:6+ 0208T1433:6+ 0214T1027:7+ 0221T1021:8+ 0228T1029:9+ 0307T1039:10- 0307T1057:10+"],
        ["grp_2", "kid_52", "Hugo", "Petit", 2014, "2026-03-14", "active", "claire.petit@mail.example", ""],
        ["grp_2", "kid_38", "Isla", "Hayes", 2013, "2026-01-10", "active", "hayes.r@mail.example", "0110T1031:1+ 0117T1040:2+ 0124T1028:3+ 0131T1036:4+ 0207T1025:5- 0214T1033:5+ 0228T1047:6- 0314T1035:6+"],
        ["grp_2", "kid_39", "Jack", "Kavanagh", 2014, "2026-01-10", "active", "jackskav@mail.example", "0110T1044:1+ 0117T1049:2+ 0124T1042:3- 0124T1057:3+ 0207T1037:4+ 0221T1044:5- 0221T1103:5+"],
        ["grp_2", "kid_40", "Kayla", "Lynch", 2015, "2026-01-17", "active", null, "0117T1052:1- 0117T1105:1+ 0131T1048:2+ 0214T1051:3+ 0228T1053:4- 0307T1045:4- 0314T1048:4-"],
        ["grp_2", "kid_41", "Liam", "Murphy", 2013, "2026-01-10", "left", "murphys@mail.example", "0110T1034:1+ 0117T1046:2-"],
        ["grp_2", "kid_42", "Maeve", "Nolan", 2012, "2026-01-10", "left", "anolan@mail.example", "0110T1029:1+ 0110T1055:2+ 0117T1033:3+ 0124T1039:4+ 0131T1055:5+"],
        ["grp_1", "kid_11", "Conor", "Daly", 2017, "2026-01-15", "active", "daly.m@mail.example", "0115T1612:1+ 0122T1618:2+ 0205T1625:3+ 0226T1615:4-"],
        ["grp_1", "kid_12", "Lily", "Osei", 2017, "2026-01-15", "active", "a.osei@mail.example", "0115T1616:1+ 0129T1620:2- 0129T1631:2+ 0312T1614:3+"],
        ["grp_3", "kid_21", "Grace", "Adeyemi", 2012, "2025-09-17", "active", "t.adeyemi@mail.example", "0114T1735:1+ 0121T1741:2+ 0204T1738:3+"],
        ["grp_3", "kid_22", "Oisin", "Reid", 2011, "2025-09-17", "active", "reid.oisin@mail.example", "0114T1733:1+ 0121T1745:2- 0121T1804:2+ 0211T1740:3+ 0304T1752:4+"],
    ];
    const submissions = [];
    for (const r of rows) {
        for (const entry of r[8] ? r[8].split(" ") : []) {
            const parts = entry.split(":");
            const number = parseInt(parts[1], 10);
            submissions.push({
                groupId: r[0],
                memberId: r[1],
                exerciseNumber: number,
                exerciseTitle: titles[r[0]][number - 1],
                submittedAt: "2026-" + parts[0].slice(0, 2) + "-" + parts[0].slice(2, 7) + ":" + parts[0].slice(7),
                result: parts[1].slice(-1) === "+" ? "passed" : "failed",
            });
        }
    }
    submissions.sort((a, b) => a.submittedAt < b.submittedAt ? 1 : a.submittedAt > b.submittedAt ? -1 : 0);
    return {
        listGroups() {
            return { groups };
        },
        listGroupMembers({ groupId }) {
            if (!groups.some(g => g.id === groupId)) throw new Error("Group not found: " + groupId);
            return {
                members: rows.filter(r => r[0] === groupId).map(r => ({
                    id: r[1], firstName: r[2], lastName: r[3], birthYear: r[4], joinedOn: r[5], status: r[6], parentEmail: r[7],
                })),
            };
        },
        listSubmissions({ groupId, memberId, page = 1 }) {
            if (!groups.some(g => g.id === groupId)) throw new Error("Group not found: " + groupId);
            const found = submissions.map((s, i) => ({ s, id: "sub_" + (4000 + submissions.length - i) }))
                .filter(x => x.s.groupId === groupId && (!memberId || x.s.memberId === memberId));
            return {
                submissions: found.slice((page - 1) * 50, page * 50).map(x => ({
                    id: x.id,
                    memberId: x.s.memberId,
                    exerciseNumber: x.s.exerciseNumber,
                    exerciseTitle: x.s.exerciseTitle,
                    submittedAt: x.s.submittedAt,
                    result: x.s.result,
                })),
                nextPage: page * 50 < found.length ? page + 1 : null,
            };
        },
    };
}
