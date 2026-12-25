(now) => {
    const at = "@nordlys.example";
    // key: [full name, email, chat display name or null, job title]
    const people = {
        hanna: ["Hanna Lindholm", "hanna.lindholm" + at, "hanna", "Office manager"],
        marcus: ["Marcus Thorsen", "marcus.thorsen" + at, "marcus", "Managing director"],
        anders: ["Anders Holm", "anders.holm" + at, "anders", "Developer"],
        beatriz: ["Beatriz Costa", "beatriz.costa" + at, "bia", "Designer"],
        cecilia: ["Cecilia Nyberg", "cecilia.nyberg" + at, "cecilia", "Copywriter"],
        dominik: ["Dominik Wolf", "dominik.wolf" + at, "dominik", "Project manager"],
        emre: ["Emre Yildiz", "emre.yildiz" + at, "emre", "Developer"],
        freja: ["Freja Madsen", "freja.madsen" + at, "freja", "Designer"],
        gustav: ["Gustav Ek", "gustav.ek" + at, "gurra", "Developer"],
        helena: ["Helena Virtanen", "helena.virtanen" + at, "helena", "Finance"],
        ivan: ["Ivan Marchetti", "ivan@marchettifoto.example", null, null],
        jasmin: ["Jasmin Keller", "jasmin.keller" + at, "jasmin", "Project manager"],
        kofi: ["Kofi Mensah", "kofi.mensah" + at, "kofi", "Developer"],
        linnea: ["Linnea Strand", "linnea.strand" + at, "linnea", "Strategist"],
        magnus: ["Magnus Dahl", "magnus.dahl" + at, "mange", "Sales"],
        noor: ["Noor Rahman", "noor.rahman" + at, "noor", "Strategist"],
        oliver: ["Oliver Brandt", "oliver.brandt" + at, "olli", "Designer"],
        petra: ["Petra Šimková", "petra.simkova" + at, "petra", "Sales"],
        rasmus: ["Rasmus Toft", "rasmus.toft" + at, "rasmus", "Intern"],
        saga: ["Saga Lund", "saga.lund" + at, "saga", "Developer"],
        viktor: ["Viktor Bergman", "viktor.bergman" + at, "viktor", "IT support"],
        hotel: ["Casa do Rio Reservations", "reservations@casadorio.example", null, null],
        printer: [null, "billing@tryckeriet.example", null, null],
    };
    const keys = Object.keys(people);
    const address = key => ({ name: people[key][0], email: people[key][1] });

    const users = keys.filter(key => people[key][2] !== null).map((key, i) => ({
        key,
        user: {
            id: "U" + (4101 + i * 7),
            displayName: people[key][2],
            fullName: people[key][0],
            email: people[key][1],
            jobTitle: people[key][3],
            isBot: false,
        },
    }));
    const bot = { id: "U4990", displayName: "calendar-bot", fullName: "Calendar Bot", email: null, jobTitle: null, isBot: true };
    const userId = key => (key === "bot" ? bot.id : users.find(u => u.key === key).user.id);

    const invited = [
        "anders", "beatriz", "cecilia", "dominik", "emre", "freja", "gustav", "helena",
        "ivan", "jasmin", "kofi", "linnea", "magnus", "noor", "oliver", "petra",
    ];
    const subject = "Porto offsite: are you in?";
    // thread, sent at, from, to, subject, body, automatic
    const emails = [
        ["thr_2201", "2026-02-11T13:05:00Z", "hanna", ["hotel"], "Group rates in May", "Hello, we are looking for about 18 single rooms in Porto from 21 to 24 May. What can you offer?", false],
        ["thr_2201", "2026-02-13T16:48:00Z", "hotel", ["hanna"], "Re: Group rates in May", "Dear Hanna, we can offer 18 rooms at 112 euros per night with breakfast. The offer is valid until 6 March.", false],
        ["thr_2204", "2026-02-16T08:20:00Z", "hanna", ["marcus"], "Porto offsite budget", "Hi Marcus, here is the budget for the offsite. Can you approve it this week?", false],
        ["thr_2204", "2026-02-18T15:50:00Z", "marcus", ["hanna"], "Re: Porto offsite budget", "Looks good, approved.", false],
        ["thr_2207", "2026-02-18T06:00:00Z", "printer", ["hanna"], "Invoice 2026-0311", "Please find attached your invoice for February.", true],
        ["thr_2210", "2026-02-19T09:42:00Z", "hanna", invited, subject, "Hi all, we are going to Porto from 21 to 24 May! Please let me know if you are coming, so that I can book the rooms. Hanna", false],
        ["thr_2210", "2026-02-19T09:43:00Z", "emre", ["hanna"], "Automatic reply: " + subject, "I am on parental leave until 2 March and read my mail now and then.", true],
        ["thr_2210", "2026-02-19T09:43:00Z", "freja", ["hanna"], "Automatic reply: " + subject, "Thanks for your mail. I am back on Monday, 23 February.", true],
        ["thr_2210", "2026-02-19T10:15:00Z", "anders", ["hanna"], "Re: " + subject, "I'm in!", false],
        ["thr_2210", "2026-02-19T14:20:00Z", "cecilia", ["hanna"], "Re: " + subject, "Sadly not, my sister gets married that Saturday.", false],
        ["thr_2210", "2026-02-19T14:31:00Z", "hanna", ["cecilia"], "Re: " + subject, "What a pity, but have a great wedding!", false],
        ["thr_2210", "2026-02-20T08:05:00Z", "ivan", ["hanna"], "Re: " + subject, "Yes, with pleasure. I will bring the camera.", false],
        ["thr_2210", "2026-02-20T09:47:00Z", "linnea", ["hanna"], "Re: " + subject, "Yes! Can I stay a day longer at my own cost?", false],
        ["thr_2215", "2026-02-20T13:10:00Z", "hanna", ["dominik", "noor"], "Meeting room for the Lumen kick-off", "I have booked the big room for Wednesday, 10 to 12. Do you need lunch?", false],
        ["thr_2215", "2026-02-20T13:36:00Z", "noor", ["hanna"], "Re: Meeting room for the Lumen kick-off", "Yes please, lunch for six.", false],
        ["thr_2210", "2026-02-22T18:33:00Z", "petra", ["hanna"], "Re: " + subject, "Count me in, I'd like a room next to Linnea if possible.", false],
        ["thr_2210", "2026-02-23T07:52:00Z", "freja", ["hanna"], "Re: " + subject, "Back at work and yes, I'm coming.", false],
    ].map(([threadId, sentAt, from, to, mailSubject, body, automatic], i) => ({
        id: "em_" + (5101 + i),
        threadId,
        folder: from === "hanna" ? "sent" : "inbox",
        from: address(from),
        to: to.map(address),
        cc: [],
        subject: mailSubject,
        body,
        sentAt,
        automatic,
        hasAttachments: from === "printer",
    }));

    const channels = [
        { id: "C301", name: "general", topic: "News for everyone", memberCount: 21 },
        { id: "C317", name: "client-lumen", topic: null, memberCount: 6 },
        { id: "C342", name: "offsite-porto", topic: "21 to 24 May", memberCount: 10 },
    ];
    // channel, posted at, user, type, text, number of the message it replies to
    const messages = [
        ["C342", "2026-02-09T10:02:00Z", "hanna", "join", "", null],
        ["C342", "2026-02-09T10:05:00Z", "hanna", "message", "Setting this up for the offsite in May. Dates and hotel to follow.", null],
        ["C342", "2026-02-09T10:11:00Z", "marcus", "join", "", null],
        ["C342", "2026-02-09T10:30:00Z", "beatriz", "join", "", null],
        ["C342", "2026-02-09T10:31:00Z", "beatriz", "message", "My home town! I can help with restaurants.", 802],
        ["C342", "2026-02-10T08:15:00Z", "oliver", "join", "", null],
        ["C342", "2026-02-12T13:40:00Z", "oliver", "message", "Never been to Porto, is the old town far from the hotel?", null],
        ["C342", "2026-02-12T14:02:00Z", "gustav", "join", "", null],
        ["C301", "2026-02-16T07:30:00Z", "bot", "message", "Reminder: all hands today at 14:00", null],
        ["C342", "2026-02-17T09:20:00Z", "anders", "join", "", null],
        ["C342", "2026-02-18T15:55:00Z", "marcus", "message", "Budget is approved, go ahead Hanna.", null],
        ["C342", "2026-02-19T09:50:00Z", "hanna", "message", "The invitation is in your inbox. Tell me by mail or here if you're coming.", null],
        ["C342", "2026-02-19T10:03:00Z", "beatriz", "message", "Of course I'm in!", 812],
        ["C301", "2026-02-19T12:15:00Z", "helena", "message", "Please hand in your January receipts by Friday.", null],
        ["C342", "2026-02-20T07:58:00Z", "gustav", "message", "Count me in. Vegetarian please.", 812],
        ["C342", "2026-02-20T08:30:00Z", "jasmin", "join", "", null],
        ["C342", "2026-02-20T08:31:00Z", "jasmin", "message", "I can't make it, we are moving house that weekend :(", null],
        ["C317", "2026-02-20T10:22:00Z", "dominik", "message", "Kick-off is on Wednesday at 10, agenda follows.", null],
        ["C342", "2026-02-20T11:12:00Z", "anders", "message", "Already looking at flights from Copenhagen, anyone else?", null],
        ["C342", "2026-02-20T12:40:00Z", "rasmus", "join", "", null],
        ["C342", "2026-02-20T12:41:00Z", "rasmus", "message", "Is there room for an intern too?", null],
        ["C342", "2026-02-23T09:05:00Z", "kofi", "join", "", null],
        ["C342", "2026-02-23T13:18:00Z", "magnus", "join", "", null],
        ["C342", "2026-02-23T13:20:00Z", "magnus", "message", "Yes from me, sorry for the late answer.", 812],
        ["C342", "2026-02-24T08:10:00Z", "marcus", "message", "How many are we now?", null],
    ].map(([channelId, postedAt, who, type, text, replyTo], i) => ({
        id: "msg_" + (801 + i),
        channelId,
        userId: userId(who),
        type,
        text,
        postedAt,
        replyTo: replyTo === null ? null : "msg_" + replyTo,
    }));

    return {
        searchEmails({ query = "", folder, sentFrom, sentTo, page = 1 }) {
            const words = query.toLowerCase().split(" ").filter(w => w !== "");
            const found = emails.filter(m => {
                const text = (m.subject + " " + m.body).toLowerCase();
                const day = m.sentAt.slice(0, 10);
                return words.every(w => text.indexOf(w) >= 0) &&
                    (!folder || m.folder === folder) &&
                    (!sentFrom || day >= sentFrom) &&
                    (!sentTo || day <= sentTo);
            }).reverse();
            return { emails: found.slice((page - 1) * 25, page * 25), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        getEmailThread({ threadId }) {
            const found = emails.filter(m => m.threadId === threadId);
            if (found.length === 0) throw new Error("Thread not found: " + threadId);
            return { threadId, emails: found };
        },
        listChannels() {
            return { channels };
        },
        listChannelMessages({ channelId, since, cursor }) {
            if (!channels.some(c => c.id === channelId)) throw new Error("Channel not found: " + channelId);
            const found = messages.filter(m => m.channelId === channelId && (!since || m.postedAt >= since)).reverse();
            const start = cursor ? Number(cursor) : 0;
            return {
                messages: found.slice(start, start + 15),
                nextCursor: start + 15 < found.length ? String(start + 15) : null,
            };
        },
        listChatUsers() {
            return { users: [...users.map(u => u.user), bot] };
        },
    };
}
