(now) => {
    const amelia = "U1001";
    const ben = "U1002";
    const chloe = "U1003";
    const daniel = "U1004";
    const esme = "U1005";
    const farid = "U1006";
    const gemma = "U1007";
    const harvey = "U1008";
    const isla = "U1009";
    const jack = "U1010";
    const katya = "U1011";
    const leo = "U1012";

    const users = [
        [amelia, "Amelia Hart", "Amelia", "Office manager", true],
        [ben, "Ben Osei", "Ben", "IT support", true],
        [chloe, "Chloe Martin", "Chloe", "Account manager", true],
        [daniel, "Daniel Frost", "Dan", "Sales", true],
        [esme, "Esme Walker", "Esme", null, true],
        [farid, "Farid Hosseini", "Farid", "Finance", true],
        [gemma, "Gemma Lloyd", "Gemma", "Customer service", true],
        [harvey, "Harvey Stone", "Harvey", "Sales", true],
        [isla, "Isla Grant", "Isla", "Marketing", true],
        [jack, "Jack Turner", "Jack", "Warehouse", true],
        [katya, "Katya Romanova", "Katya", "Purchasing", true],
        [leo, "Leo Barnes", "Leo", "Sales", false],
    ].map(u => ({
        id: u[0],
        fullName: u[1],
        displayName: u[2],
        email: u[1].toLowerCase().split(" ").join(".") + "@brightwell.example",
        jobTitle: u[3],
        active: u[4],
    }));

    const channels = [
        { id: "C301", name: "general", topic: "News for everybody", memberCount: 12, archived: false },
        { id: "C302", name: "kudos", topic: "Say thank you! Tag the person you want to thank.", memberCount: 11, archived: false },
        { id: "C303", name: "it-help", topic: null, memberCount: 11, archived: false },
        { id: "C304", name: "lunch", topic: "Who is going where", memberCount: 8, archived: false },
        { id: "C305", name: "kudos-2024", topic: "Old channel, please use #kudos", memberCount: 9, archived: true },
    ];

    // channel, sent at, author, tagged people, replies, text; oldest first
    const messages = [
        ["C305", "2024-12-19T15:02:00Z", amelia, [leo], 0, "Thanks @Leo for the Christmas quiz"],
        ["C302", "2026-01-12T10:05:00Z", amelia, [farid], 0, "@Farid thank you for getting the year-end invoices out in time"],
        ["C302", "2026-01-14T14:31:00Z", ben, [farid, chloe], 1, "@Farid and @Chloe, thanks for testing the new laptops"],
        ["C302", "2026-01-15T09:22:00Z", esme, [katya], 0, "Shout-out to @Katya for the fast delivery of the chairs"],
        ["C302", "2026-01-19T16:40:00Z", gemma, [farid], 2, "@Farid sorted out a refund for me in five minutes. Thank you!"],
        ["C302", "2026-01-21T11:13:00Z", jack, [chloe], 0, "Thank you @Chloe for warning us about the big order"],
        ["C302", "2026-01-23T13:55:00Z", harvey, [isla], 0, "@Isla the new brochure is great, thanks"],
        ["C302", "2026-01-27T08:47:00Z", katya, [chloe], 0, "@Chloe thanks for the lift to the station"],
        ["C302", "2026-01-30T16:45:00Z", daniel, [farid], 0, "Expenses paid within a day, thank you @Farid"],
        ["C301", "2026-02-02T08:30:00Z", amelia, [], 3, "Good morning all, the lift is out of order until Wednesday."],
        ["C302", "2026-02-02T09:14:00Z", ben, [gemma], 1, "Big thanks to @Gemma for covering the front desk on Friday"],
        ["C302", "2026-02-02T13:40:00Z", chloe, [farid], 0, "@Farid thanks for explaining the new VAT form to me"],
        ["C302", "2026-02-03T10:05:00Z", isla, [gemma, ben], 0, "@Gemma and @Ben saved my webinar this morning, thank you both!"],
        ["C303", "2026-02-03T11:20:00Z", jack, [ben], 4, "@Ben the label printer is stuck again"],
        ["C302", "2026-02-03T16:22:00Z", daniel, [katya], 0, "Thank you @Katya for the samples, the customer loved them"],
        ["C302", "2026-02-04T11:31:00Z", harvey, [harvey], 5, "Thanks to @Harvey for finishing the last of the biscuits. Somebody had to."],
        ["C302", "2026-02-04T15:48:00Z", amelia, [ben, chloe], 0, "@Ben @Chloe thanks for carrying all those boxes upstairs"],
        ["C302", "2026-02-05T09:02:00Z", jack, [gemma], 0, "@Gemma thanks for calming down the customer from Leeds"],
        ["C302", "2026-02-06T14:10:00Z", esme, [], 2, "Whoever fixed the coffee machine: THANK YOU"],
        ["C302", "2026-02-06T16:55:00Z", katya, [farid, gemma], 0, "@Farid and @Gemma, thank you for staying late for the stock count"],
        ["C302", "2026-02-09T10:20:00Z", farid, [ben], 0, "Thanks @Ben, my screen works again"],
        ["C302", "2026-02-10T09:45:00Z", gemma, [katya], 0, "@Katya found the missing parcel. Hero."],
        ["C302", "2026-02-10T17:03:00Z", amelia, [daniel, isla], 1, "Great open day! Thank you @Dan and @Isla for the stand"],
        ["C302", "2026-02-11T12:12:00Z", chloe, [gemma], 0, "@Gemma thank you for taking my calls during the dentist visit"],
        ["C304", "2026-02-11T12:15:00Z", jack, [], 0, "Noodle place at 12:30?"],
        ["C302", "2026-02-12T08:58:00Z", jack, [katya], 0, "New gloves for the whole warehouse, thanks @Katya!"],
        ["C302", "2026-02-12T15:30:00Z", isla, [chloe], 0, "@Chloe thanks for the customer quotes"],
        ["C302", "2026-02-13T16:41:00Z", daniel, [ben, gemma], 0, "Thanks @Ben and @Gemma for rescuing my presentation"],
        ["C302", "2026-02-16T09:27:00Z", esme, [farid], 0, "@Farid thank you for your patience with my first expense claim"],
        ["C302", "2026-02-17T11:09:00Z", ben, [jack], 0, "@Jack thanks for moving the old servers"],
        ["C302", "2026-02-17T14:52:00Z", harvey, [harvey, isla], 3, "Biggest deal of the year signed, well done @Harvey and @Isla"],
        ["C302", "2026-02-18T10:36:00Z", farid, [gemma], 0, "Thank you @Gemma for chasing the late payers with me"],
        ["C302", "2026-02-19T13:15:00Z", gemma, [ben], 0, "@Ben thanks for the new headset"],
        ["C302", "2026-02-19T16:08:00Z", katya, [daniel], 0, "@Dan thanks for picking up the parts on your way back"],
        ["C302", "2026-02-20T15:59:00Z", amelia, [katya, farid], 0, "The budget is done, thank you @Katya and @Farid"],
        ["C302", "2026-02-23T09:33:00Z", jack, [ben], 0, "Scanner fixed before the first truck came in. Thanks @Ben"],
        ["C302", "2026-02-24T12:47:00Z", chloe, [esme], 0, "@Esme thank you for the lovely flowers at reception"],
        ["C302", "2026-02-25T10:01:00Z", daniel, [gemma], 0, "@Gemma thanks for the tip about the Harrogate customer"],
        ["C302", "2026-02-26T14:26:00Z", ben, [katya, harvey], 0, "@Katya and @Harvey, thanks for clearing out the storage room"],
        ["C302", "2026-02-27T17:20:00Z", isla, [chloe], 0, "@Chloe thank you for proofreading the newsletter"],
        ["C302", "2026-03-02T09:11:00Z", chloe, [ben], 0, "Thanks @Ben for the quick password reset"],
        ["C302", "2026-03-02T11:38:00Z", farid, [ben, katya], 0, "@Ben @Katya thank you for the new scanner"],
        ["C301", "2026-03-02T12:00:00Z", amelia, [], 1, "Fire drill on Thursday at 11."],
        ["C302", "2026-03-03T08:50:00Z", isla, [katya], 0, "@Katya the banners arrived today, thank you!"],
    ].map((m, i) => ({
        id: "M" + (88120 + i),
        channelId: m[0],
        authorId: m[2],
        sentAt: m[1],
        text: m[5],
        mentions: m[3],
        replyCount: m[4],
    }));
    messages.reverse();

    return {
        listChannels() {
            return channels;
        },
        listMessages({ channelId, after, before, cursor }) {
            if (channels.filter(c => c.id === channelId).length === 0) throw new Error("No channel with id " + channelId);
            const found = messages.filter(m => m.channelId === channelId && (!after || m.sentAt > after) && (!before || m.sentAt < before));
            const start = cursor ? Number(cursor) : 0;
            const end = start + 15;
            return { messages: found.slice(start, end), nextCursor: end < found.length ? String(end) : null };
        },
        getUser({ userId }) {
            const found = users.filter(u => u.id === userId);
            if (found.length === 0) throw new Error("No user with id " + userId);
            return found[0];
        },
    };
}
