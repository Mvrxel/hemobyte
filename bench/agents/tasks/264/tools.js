(now) => {
    const members = [
        ["Annika Behrens", "Office Manager"],
        ["Oliver Kranz", "Head of Unit"],
        ["Ayşe Demir", "Policy Officer"],
        ["Philipp Neubert", "Policy Officer"],
        ["Marie-Luise Hartung", "Deputy Head of Unit"],
        ["Tobias Reimann", "Statistician"],
        ["Svenja Lorenzen", "Policy Officer"],
        ["Jakob Wendt", "Trainee"],
        ["Ulrike Baumgart", "Legal Adviser"],
        ["Daniel Kowalski", "Policy Officer"],
        ["Friederike Moll", "Press Contact"],
        ["Hassan Farouk", "Budget Officer"],
        ["Christine Pohl", null],
        ["Sebastian Thoma", "Policy Officer"],
        ["Leonie Krug", "Student Assistant"],
        ["Matthias Eck", "Policy Officer"],
        ["Renate Zander", "Registry"],
        ["Florian Gebhardt", "Project Officer"],
        ["Nadja Petrova", "Policy Officer"],
        ["Bernhard Schuster", "Legal Adviser"],
        ["Isabel Fuchs", "Project Officer"],
        ["Minutes Bot", null, true],
    ].map(([displayName, jobTitle, isBot = false], i) => ({ id: "U" + (2004 + i * 11), displayName, jobTitle, isBot }));
    const who = i => ({ id: members[i].id, displayName: members[i].displayName });
    const react = (emoji, list) => ({ emoji, count: list.length, userIds: list.map(i => members[i].id) });

    const messages = [
        [0, "2026-11-12T08:02:00Z", "unit-b4", "Reminder: please vote for the Christmas lunch by Monday, I have to book the table!", 1, [react("thumbsup", [1, 5, 9])]],
        [21, "2026-11-11T14:35:00Z", "unit-b4", "The minutes of the unit meeting on 11 November are ready.", 0, []],
        [11, "2026-11-10T09:12:00Z", "unit-b4", "Travel claims for October have to be with me by Friday, please.", 2, [react("thumbsup", [3, 6, 13, 17])]],
        [0, "2026-11-09T13:20:00Z", "floor-3", "Christmas tree for the third floor arrives on 27 November. Who helps to put it up?", 4, [react("hand", [7, 14])]],
        [0, "2026-11-05T10:15:00Z", "unit-b4",
            "Dear all, which day suits you for our Christmas lunch? Please vote with the numbers, more than one is fine.\n1️⃣ Tuesday, 8 December\n2️⃣ Thursday, 10 December\n3️⃣ Friday, 11 December\n4️⃣ Wednesday, 16 December",
            3, [
                react("two", [1, 0, 3, 8, 2, 6, 13, 10, 17, 15, 20]),
                react("one", [3, 1, 7, 4, 12, 9, 18, 14]),
                react("four", [4, 0, 9, 6, 15, 18]),
                react("christmas_tree", [8, 0]),
                react("three", [2, 7, 13, 10]),
                react("eyes", [11]),
            ]],
        [4, "2026-11-04T15:48:00Z", "unit-b4", "The Christmas closing days are 24 December to 1 January. Please enter your leave.", 0, [react("thumbsup", [0, 2, 5, 11, 16])]],
        [0, "2026-11-03T07:55:00Z", "unit-b4", "The coffee machine is back!", 0, [react("tada", [1, 2, 3, 5, 7, 9, 14, 19]), react("coffee", [12, 16])]],
        [8, "2026-10-29T11:30:00Z", "unit-b4", "Does anybody have the comments of the states on article 7?", 5, []],
    ].map(([author, postedAt, channelName, text, replyCount, reactions], i) => ({
        id: "p" + (77180 - i * 23), channelName, author: who(author), text, postedAt, replyCount, reactions,
    }));

    return {
        searchMessages({ query = "", channelName, onlyMine = false, limit = 20 } = {}) {
            const words = query.toLowerCase().split(/\s+/).filter(w => w);
            return messages.filter(m => words.every(w => m.text.toLowerCase().indexOf(w) >= 0)
                && (!channelName || m.channelName === channelName) && (!onlyMine || m.author.id === members[0].id)).slice(0, limit);
        },
        listChannelMembers({ channelName }) {
            if (channelName === "unit-b4") return members;
            if (channelName === "floor-3") return members.slice(0, 15);
            throw new Error("Channel not found: " + channelName);
        },
    };
}
