(now) => {
    const teammates = [
        { id: "tm_01", name: "Ines Duarte", email: "ines@teekontor-nord.de", active: true },
        { id: "tm_02", name: "Tobias Kern", email: "tobias@teekontor-nord.de", active: true },
        { id: "tm_03", name: "Paul Reimann", email: "paul@teekontor-nord.de", active: false },
        { id: "tm_04", name: "Maya Lindqvist", email: "maya@teekontor-nord.de", active: true },
    ];
    const subjects = [
        ["Where is my order?", "delivery"], ["Darjeeling tastes different this time", "product"], ["Change of address", "account"],
        ["Tin arrived dented", "complaint"], ["Do you ship to Norway?", "delivery"], ["Invoice for our office order", "invoice"],
        ["Which green tea has little caffeine?", "product"], ["Voucher code doesn't work", "shop"],
    ];
    const customers = ["h.brandes", "lena.ott", "familie.krug", "s.nowicki", "buero.halm", "peer.lund", "anke.r", "j.moser", "t.wiebe", "carla.funk", "m.oezdemir"];
    // minutes until the first answer
    const delays = {
        tm_01: [42, 95, 1210, 66, 180, 128, 2745, 51, 74, 330, 108, 1385, 88],
        tm_02: [260, 1490, 385, 145, 3020, 540, 1105, 215, 4410, 670, 312],
        tm_04: [120, 205, 35, 980, 158, 440, 1322, 250, 97, 174],
    };
    const used = { tm_01: 0, tm_02: 0, tm_04: 0 };
    const turn = ["tm_01", "tm_02", "tm_04", "tm_01", "tm_02", "tm_01", "tm_04"];
    const two = n => (n < 10 ? "0" + n : "" + n);
    // minutes since 1 January 2026, 00:00
    const iso = minutes => {
        const lengths = [31, 28, 31];
        let day = Math.floor(minutes / 1440), month = 0;
        while (day >= lengths[month]) day -= lengths[month++];
        return "2026-" + two(month + 1) + "-" + two(day + 1) + "T" + two(Math.floor(minutes / 60) % 24) + ":" + two(minutes % 60) + ":00Z";
    };
    const conversations = [];
    for (let i = 0; i < 128; i++) {
        const received = 1440 * Math.floor(i * 0.475) + 380 + (i * 197) % 760;
        const spam = i % 13 === 6;
        const silent = spam || i % 19 === 11 || i === 122 || i === 125;
        const who = silent ? null : turn[i % 7];
        const replied = silent ? null : received + delays[who][used[who]++ % delays[who].length];
        const s = subjects[(i * 3) % 8];
        conversations.push({
            id: "mc_" + (8801 + i),
            subject: spam ? "Your domain is about to expire" : s[0],
            customerEmail: spam ? "notice" + i + "@domain-renewal.info" : customers[(i * 5) % 11] + "@posthof.de",
            receivedAt: iso(received),
            status: spam ? "spam" : silent || i > 118 ? "open" : "closed",
            tags: spam ? [] : [s[1]],
            assigneeId: spam ? null : who === "tm_02" && i % 4 === 0 ? "tm_04" : who,
            firstReplyAt: silent ? null : iso(replied),
            firstReplyById: who,
            messageCount: silent ? 1 : 2 + (i * 7) % 5,
        });
    }
    conversations.sort((a, b) => (a.receivedAt < b.receivedAt ? -1 : 1));
    const channels = ["general", "team", "orders", "random"];
    let posted = 0;
    return {
        listMailConversations({ receivedFrom, receivedTo, cursor }) {
            const found = conversations.filter(c => c.receivedAt.slice(0, 10) >= receivedFrom && c.receivedAt.slice(0, 10) <= receivedTo);
            const start = cursor ? Number(cursor.slice(2)) : 0;
            if (!(start >= 0)) throw new Error("Invalid cursor: " + cursor);
            return { conversations: found.slice(start, start + 30), nextCursor: start + 30 < found.length ? "p_" + (start + 30) : null };
        },
        listTeammates() {
            return { teammates };
        },
        postMessage({ channel, text }) {
            if (channels.indexOf(channel.replace(/^#/, "")) < 0) throw new Error("Channel not found: " + channel);
            if (!text) throw new Error("The message is empty");
            posted++;
            return { messageId: "m_" + (66120 + posted) };
        },
    };
}
