(now) => {
    const signup = (name, quantity, comment, status = "active") => ({ name, quantity, comment, status });
    const item = (id, title, needed, signups) => ({ id, item: title, needed, signups });

    const sheets = [
        {
            id: "sheet_3307", title: "Teacher appreciation lunch", date: "2026-05-06", status: "closed", createdBy: "Rebecca Stone",
            startTime: "11:30", endTime: "13:00", location: "Teachers' lounge",
            items: [
                item("it_1", "Sandwich tray", 2, [signup("Jenna Moreau", 1, null), signup("Eric Lund", 1, "from the deli")]),
                item("it_2", "Cookies (dozen)", 3, [signup("Kim Nguyen", 3, null)])
            ]
        },
        {
            id: "sheet_3391", title: "End-of-year potluck, Ms. Alvarez's class", date: "2026-05-22", status: "open", createdBy: "Jenna Moreau",
            startTime: "17:30", endTime: "19:00", location: "Picnic shelter behind Maple Grove Elementary",
            items: [
                item("it_11", "Main dish", 4, [signup("Dana Whitfield", 1, "chicken enchiladas"), signup("Marcus Bell", 1, "baked ziti"), signup("Priya Raman", 1, "veggie biryani, mild")]),
                item("it_12", "Green salad", 2, [signup("Colleen Fischer", 1, null), signup("Tomás Ortega", 1, null, "cancelled")]),
                item("it_13", "Fruit platter", 2, [signup("Yuki Tanaka", 2, null)]),
                item("it_14", "Dessert", 3, [signup("Angela Russo", 1, "brownies, no nuts"), signup("Ben Kowalski", 2, "lemon bars and a pie")]),
                item("it_15", "Chips and dip", 2, [signup("Shanice Moore", 1, null), signup("Eric Lund", 1, "salsa and guacamole")]),
                item("it_16", "Juice boxes (pack of 10)", 4, [signup("Luis Herrera", 2, null)]),
                item("it_17", "Water bottles (case of 24)", 2, [signup("Kim Nguyen", 2, null)]),
                item("it_18", "Paper plates and cups (set for 50)", 1, [signup("Rebecca Stone", 1, "left over from the bake sale")]),
                item("it_19", "Napkins and forks (set for 50)", 1, []),
                item("it_20", "Bag of ice", 3, [])
            ]
        },
        {
            id: "sheet_3392", title: "End-of-year potluck, Mr. Dunn's class", date: "2026-05-21", status: "open", createdBy: "Heather Quinn",
            startTime: "17:00", endTime: "18:30", location: "Cafeteria",
            items: [
                item("it_31", "Main dish", 4, [signup("Heather Quinn", 2, null), signup("Dana Whitfield", 1, "for Caleb's class")]),
                item("it_32", "Dessert", 3, [])
            ]
        },
        {
            id: "sheet_3410", title: "Field day volunteers", date: "2026-05-29", status: "open", createdBy: "Coach Ramirez",
            startTime: "08:45", endTime: "12:00", location: "Soccer field",
            items: [
                item("it_41", "Water station helper", 4, [signup("Jenna Moreau", 1, null), signup("Luis Herrera", 1, null)]),
                item("it_42", "Timekeeper", 2, [signup("Marcus Bell", 1, null)])
            ]
        }
    ].sort((a, b) => (a.date < b.date ? -1 : 1));

    const groups = [
        { id: "grp_801", name: "Maple Grove PTA", memberCount: 143, archived: false },
        { id: "grp_774", name: "Ms. Alvarez class parents 2024-25", memberCount: 39, archived: true },
        { id: "grp_822", name: "Ms. Alvarez class parents 2025-26", memberCount: 41, archived: false },
        { id: "grp_830", name: "U8 Comets soccer", memberCount: 26, archived: false }
    ];
    const posted = [];

    return {
        listSignupSheets({ status } = {}) {
            return {
                sheets: sheets.filter(s => !status || s.status === status)
                    .map(s => ({ id: s.id, title: s.title, date: s.date, status: s.status, createdBy: s.createdBy }))
            };
        },
        getSignupSheet({ sheetId }) {
            const sheet = sheets.filter(s => s.id === sheetId)[0];
            if (!sheet) throw new Error("Sign-up sheet not found: " + sheetId);
            return sheet;
        },
        listGroups() {
            return { groups: groups };
        },
        postMessage({ groupId, text }) {
            const group = groups.filter(g => g.id === groupId)[0];
            if (!group) throw new Error("Group not found: " + groupId);
            if (group.archived) throw new Error("This group is archived");
            if (!text) throw new Error("The message is empty");
            posted.push({ groupId, text });
            return { messageId: "gm_" + (5500 + posted.length) };
        }
    };
}
