(now) => {
    const rows = [
        ["u_1180", "Ruth Haldane", "Ruth", "+447700900101", "1974-08-19", true],
        ["u_1204", "Euan Haldane", "Euan H", "+447700900114", "1972-02-03", false],
        ["u_1377", "Isla Haldane", "isla ✨", "+447700900126", "2006-11-28", false],
        ["u_1378", "Ben Haldane", "Benny", "+447700900127", "2009-05-14", false],
        ["u_2045", "Moira Haldane", "Moira", "+447700900139", "1948-01-22", false],
        ["u_2046", "Grandad Alec", "Alec Haldane", "+447700900140", "1946-04-17", false],
        ["u_2310", "Aunt Pat", "Patricia Frew", "+447700900153", null, false],
        ["u_2311", "Uncle Graham", "GF", "+447700900154", null, false],
        ["u_2519", "Callum Frew", "Cal", "+447700900168", "1999-09-30", false],
        ["u_2520", "Sophie Frew", "Sophie F.", "+447700900169", "2002-12-08", false],
        ["u_3862", null, "Jonas 🎸", "+447700900187", null, false],
        ["u_3990", "Niamh", "Niamh Doyle", "+447700900195", null, false],
        ["u_4107", "Dr Sethi Dentist", "Sethi Dental", "+447700900202", null, false],
        ["u_4233", "Karen Book Club", "Karen W", "+447700900216", null, false],
        ["u_4234", "Lesley Book Club", "Lesley", "+447700900217", null, false],
        ["u_4240", null, "Deborah", "+447700900223", null, false],
    ];
    const contacts = rows.map(r => ({ userId: r[0], savedName: r[1], profileName: r[2], phone: r[3], birthday: r[4], isMe: r[5] }));
    const family = ["u_1180", "u_1204", "u_1377", "u_1378", "u_2045", "u_2046", "u_2310", "u_2311", "u_2519", "u_2520", "u_3862", "u_3990"];
    const polls = [
        {
            id: "poll_889", groupId: "grp_17", groupName: "Haldanes & Frews", question: "What are you bringing on Easter Sunday?",
            createdAt: "2026-03-27T17:06:00Z", multipleChoice: true,
            options: [
                { text: "Roast lamb", voterIds: ["u_1180"] },
                { text: "Potato salad", voterIds: ["u_2045", "u_1378"] },
                { text: "Green salad", voterIds: [] },
                { text: "Dessert", voterIds: ["u_2310", "u_1377", "u_1378"] },
                { text: "Drinks", voterIds: ["u_2311", "u_3862"] },
                { text: "Bread and cheese", voterIds: ["u_2519"] },
            ],
            eligibleUserIds: family, closed: false,
        },
        {
            id: "poll_861", groupId: "grp_31", groupName: "Book club", question: "Which book for April?",
            createdAt: "2026-03-19T20:11:00Z", multipleChoice: false,
            options: [
                { text: "Small Things Like These", voterIds: ["u_1180", "u_4233", "u_4240"] },
                { text: "The Salt Path", voterIds: ["u_4234"] },
            ],
            eligibleUserIds: ["u_1180", "u_4233", "u_4234", "u_4240"], closed: true,
        },
        {
            id: "poll_798", groupId: "grp_22", groupName: "Alec's 80th (secret!)", question: "Present for Grandad's 80th?",
            createdAt: "2026-02-22T10:45:00Z", multipleChoice: false,
            options: [
                { text: "Garden bench", voterIds: ["u_1180", "u_1204", "u_2045", "u_2310", "u_2520", "u_3990"] },
                { text: "Weekend in Oban", voterIds: ["u_1377", "u_1378", "u_2311", "u_2519"] },
            ],
            eligibleUserIds: family.filter(id => id !== "u_2046" && id !== "u_3862"), closed: true,
        },
    ];
    return {
        listMyPolls() {
            return { polls };
        },
        listContacts() {
            return { contacts };
        },
    };
}
