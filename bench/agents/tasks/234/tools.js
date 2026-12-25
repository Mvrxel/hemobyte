(now) => {
    const users = {
        claudia: { id: "U0118", displayName: "Claudia Reisinger" },
        lukas: { id: "U0203", displayName: "Lukas Ebner" },
        miriam: { id: "U0147", displayName: "Miriam Stadler" },
        georg: { id: "U0092", displayName: "Georg Pichler" },
        sabine: { id: "U0311", displayName: "Sabine Kofler" },
        thomas: { id: "U0276", displayName: "Thomas Wimmer" },
        julia: { id: "U0254", displayName: "Julia Haslinger" },
        katharina: { id: "U0065", displayName: "Katharina Moser" },
        stefan: { id: "U0189", displayName: "Stefan Leitner" },
    };
    const channels = { "all-linz": "C01", "audit-west": "C07", "vat-questions": "C11", "office-move": "C19", "it-rollout": "C23" };

    // Each thread: channel, then messages as [author, time, text, reactions]
    const threads = [
        ["audit-west", [
            ["georg", "2026-11-16T13:00:00Z", "Here is the sampling list for the bakery audits. Comments welcome."],
            ["claudia", "2026-11-16T14:10:00Z", "Looks good, please add two from Wels."],
            ["georg", "2026-11-17T12:20:00Z", "@Claudia Reisinger Wels is in. Shall we also take the two from Steyr?"],
        ]],
        ["it-rollout", [
            ["thomas", "2026-11-16T15:20:00Z", "@Claudia Reisinger your old phone can go back to us whenever you pass by."],
        ]],
        ["all-linz", [
            ["katharina", "2026-11-17T06:55:00Z", "Good morning @channel, the lift in building B is out of order until noon.", [["thumbsup", ["lukas", "julia", "claudia"]]]],
        ]],
        ["vat-questions", [
            ["lukas", "2026-11-17T07:42:00Z", "@Claudia Reisinger does the reverse charge rule also apply in the Hofer Bau case?"],
            ["miriam", "2026-11-17T08:10:00Z", "I think so, but Claudia should confirm it.", [["thumbsup", ["lukas"]]]],
        ]],
        ["office-move", [
            ["sabine", "2026-11-17T08:15:00Z", "@Claudia Reisinger your team gets rooms 3.12 to 3.16. Ok for you?", [["thumbsup", ["claudia"]]]],
        ]],
        ["audit-west", [
            ["georg", "2026-11-17T09:30:00Z", "@Claudia Reisinger I need your signature on the audit plan for the first quarter."],
            ["claudia", "2026-11-17T11:05:00Z", "Signed it over lunch."],
            ["georg", "2026-11-17T11:07:00Z", "Perfect, thanks!"],
        ]],
        ["it-rollout", [
            ["thomas", "2026-11-17T14:05:00Z", "@Claudia Reisinger @Georg Pichler your new laptops are ready. What time on Friday suits you for the swap?"],
            ["georg", "2026-11-17T14:22:00Z", "10:00 is fine for me.", [["white_check_mark", ["thomas"]]]],
        ]],
        ["all-linz", [
            ["katharina", "2026-11-17T15:10:00Z", "Big thanks to @Claudia Reisinger for the cake yesterday!", [["heart", ["claudia", "stefan", "julia"]], ["cake", ["miriam"]]]],
        ]],
        ["vat-questions", [
            ["miriam", "2026-11-18T07:20:00Z", "@Claudia Reisinger I put the draft for the Chamber of Commerce in our folder. Can you read it by Friday?"],
            ["claudia", "2026-11-18T17:45:00Z", "Read it, two small remarks in the document."],
        ]],
        ["office-move", [
            ["sabine", "2026-11-18T09:00:00Z", "@Claudia Reisinger how many key cards does your team need from January?", [["eyes", ["stefan"]]]],
            ["stefan", "2026-11-18T09:25:00Z", "Same question for us, I will check."],
            ["sabine", "2026-11-18T14:50:00Z", "@Claudia Reisinger sorry to push, I have to order the cards on Friday."],
        ]],
        ["audit-west", [
            ["julia", "2026-11-18T10:40:00Z", "@Claudia Reisinger Ms Huber from Hofer Bau rang. She would like a call back before Friday noon, 0732 555 018."],
        ]],
        ["it-rollout", [
            ["thomas", "2026-11-18T13:15:00Z", "@Claudia Reisinger you can open the archive folder now.", [["white_check_mark", ["claudia"]]]],
        ]],
        ["vat-questions", [
            ["lukas", "2026-11-18T14:30:00Z", "@Claudia Reisinger may I use your slides on tourist refunds for the new colleagues?"],
            ["claudia", "2026-11-19T06:50:00Z", "Of course, take whatever you need."],
        ]],
        ["all-linz", [
            ["stefan", "2026-11-18T15:55:00Z", "We still need two runners for the office team in March. @Claudia Reisinger, @Julia Haslinger, how about it?"],
            ["julia", "2026-11-18T16:03:00Z", "I'm in!", [["tada", ["stefan"]]]],
        ]],
        ["audit-west", [
            ["julia", "2026-11-19T06:40:00Z", "@Claudia Reisinger good morning, do you have five minutes before the team meeting?"],
        ]],
        ["office-move", [
            ["sabine", "2026-11-18T11:30:00Z", "The boxes for the move are in the basement, please take ten per person."],
        ]],
    ];

    const messages = [];
    let number = 40217;
    threads.forEach(([channelName, list]) => {
        let threadId = null;
        list.forEach(([who, sentAt, text, reactions = []]) => {
            number += 13;
            const id = "msg-" + number;
            threadId = threadId || id;
            messages.push({
                id, channelId: channels[channelName], channelName, threadId, author: users[who], text, sentAt, editedAt: null,
                reactions: reactions.map(([emoji, names]) => ({ emoji, userIds: names.map(n => users[n].id) })),
                link: "https://chat.finanz-linz.example/" + channels[channelName] + "/" + id,
            });
        });
    });
    const byTime = (a, b) => a.sentAt < b.sentAt ? -1 : a.sentAt > b.sentAt ? 1 : 0;

    return {
        getMe() {
            return { ...users.claudia, department: "Business Taxation West", timeZone: "Europe/Vienna" };
        },
        searchMessages({ mentions, authorId, channelId, sentFrom, sentBefore, page = 1 } = {}) {
            const named = Object.keys(users).map(k => users[k]).filter(u => u.id === mentions)[0];
            if (mentions && !named) throw new Error("Unknown user: " + mentions);
            const found = messages.filter(m => (!mentions || m.text.indexOf("@" + named.displayName) >= 0)
                && (!authorId || m.author.id === authorId) && (!channelId || m.channelId === channelId)
                && (!sentFrom || m.sentAt >= sentFrom) && (!sentBefore || m.sentAt < sentBefore)).sort(byTime).reverse();
            return { messages: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        getThread({ threadId }) {
            const found = messages.filter(m => m.threadId === threadId);
            if (!found.length) throw new Error("Thread not found: " + threadId);
            return found.sort(byTime);
        },
    };
}
