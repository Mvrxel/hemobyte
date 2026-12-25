(now) => {
    const names = ["Lotte Claes", "Bram Peeters", "Fatima Aydin", "Joris Maes", "An Wouters", "Pieter De Smet", "Sofie Jacobs", "Milan Goossens", "Els Vermeulen", "Karim Benali", "Nele Hermans"];
    const texts = [
        "Hi, my rear brake is squealing, can I drop the bike off this week?",
        "Is my bike ready yet?",
        "Do you also repair e-bikes from other shops?",
        "How much is a new chain with fitting?",
        "Flat tyre, can you do it while I wait?",
        "What time do you close today?",
        "Do you have a child seat for a 28 inch bike?",
    ];
    const times = ["09:14", "17:42", "12:05", "10:31", "20:18", "15:27", "08:52", "13:39", "18:56", "11:20", "21:47"];
    // Monday to Sunday
    const usual = [6, 5, 3, 4, 5, 7, 1];
    const months = [["2025-12", 31], ["2026-01", 31], ["2026-02", 28], ["2026-03", 5]];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const conversations = [];
    const add = (date, startedBy, status, firstMessage) => {
        const n = conversations.length;
        const time = times[n % 11];
        conversations.push({
            id: "cv" + (52000 + n * 3),
            customerName: status === "spam" ? "SEO Expert" : names[(n * 4) % 11],
            startedBy,
            startedAt: date + "T" + time + ":00+01:00",
            lastMessageAt: date + "T" + time.slice(0, 2) + ":59:00+01:00",
            channel: ["website", "whatsapp", "whatsapp", "instagram", "website"][n % 5],
            status,
            firstMessage,
            messageCount: status === "spam" ? 1 : 2 + (n * 5) % 9,
        });
    };
    let day = 0; // 1 December 2025 is a Monday
    months.forEach(([month, length]) => {
        for (let d = 1; d <= length; d++, day++) {
            const date = month + "-" + two(d);
            const holiday = date === "2025-12-25" || date === "2025-12-26" || date === "2026-01-01";
            const count = holiday ? 0 : usual[day % 7] + (day * 5) % 3 - 1;
            for (let i = 0; i < count; i++) add(date, "customer", "closed", texts[(day + i * 3) % 7]);
            if (day % 6 === 2) add(date, "customer", "spam", "Get your shop to the top of every web search!!");
            if (day % 7 === 2 || day % 7 === 4) add(date, "shop", "closed", "Hello, your bike is ready. You can pick it up until 18:00.");
        }
    });
    conversations.sort((a, b) => (a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0));
    conversations.slice(-6).forEach(c => { if (c.status === "closed") c.status = "open"; });
    return {
        listConversations({ startedFrom, startedTo, page = 1 }) {
            const found = conversations.filter(c => c.startedAt.slice(0, 10) >= startedFrom && c.startedAt.slice(0, 10) <= startedTo);
            return {
                conversations: found.slice((page - 1) * 100, page * 100),
                totalCount: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
    };
}
