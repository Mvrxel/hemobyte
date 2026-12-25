(now) => {
    const two = n => (n < 10 ? "0" : "") + n;
    const H = "hard_to_understand", M = "information_missing", O = "outdated", B = "link_broken", X = "other";
    // votes and noVotes are those of May 2026; reasons are handed out to the "no" votes in turn
    const areas = [
        { name: "Income tax", path: "/income-tax", votes: 84, noVotes: 23, reasons: [H, null, M, H, null, O, H], pages: ["Tax return for employees", "Allowances", "Deadlines", "Working from home", "Commuting costs"] },
        { name: "VAT", path: "/vat", votes: 61, noVotes: 27, reasons: [M, H, null, M, X, M], pages: ["Rates", "Registering for VAT", "Selling to other countries", "Small businesses"] },
        { name: "Property tax", path: "/property-tax", votes: 47, noVotes: 30, reasons: [H, M, H, null, H, B, H, O], pages: ["How your home is valued", "New valuation 2026", "Appeal against a valuation"] },
        { name: "Inheritance and gifts", path: "/inheritance", votes: 26, noVotes: 9, reasons: [null, M, H, M, null], pages: ["Tax-free amounts", "What to do after a death"] },
        { name: "Self-employed", path: "/self-employed", votes: 52, noVotes: 19, reasons: [O, null, O, H, B], pages: ["Starting a business", "Bookkeeping", "Advance payments", "Cash registers"] },
        { name: "Refunds", path: "/refunds", votes: 38, noVotes: 8, reasons: [B, X, null, B], pages: ["When will I get my money", "Change your bank details"] },
        { name: "Charities", path: "/charities", votes: 11, noVotes: 7, reasons: [H, null, B], pages: ["Donation receipts", "Register a charity"] },
        { name: "Car tax", path: "/car-tax", votes: 14, noVotes: 3, reasons: [null, M], pages: ["Rates for electric cars"] },
    ];
    const comments = {
        hard_to_understand: ["I had to read this three times.", null, "Please write this for normal people.", null],
        information_missing: ["What about couples who live apart?", null, null],
        outdated: ["Still shows the amounts for 2025.", null],
        link_broken: ["The link to the form does not work.", "PDF does not open", null],
        other: ["Why can't I just call someone?", null],
    };
    const devices = ["desktop", "mobile", "mobile", "desktop", "tablet"];
    const pages = [];
    const votes = [];
    areas.forEach((area, a) => {
        const ids = area.pages.map((title, k) => {
            const id = "pg_" + (2010 + a * 20 + k);
            pages.push({
                id,
                path: area.path + "/" + title.toLowerCase().split(" ").join("-"),
                title,
                topicArea: area.name,
                status: title === "Working from home" ? "withdrawn" : "online",
                updatedAt: "2026-0" + (1 + ((a + k * 2) % 5)) + "-" + two(3 + ((a * 7 + k * 5) % 24)) + "T09:00:00Z",
            });
            return id;
        });
        const add = (v, day, helpful, reason) => {
            const texts = reason ? comments[reason] : [null];
            votes.push({
                pageId: ids[v % ids.length],
                createdAt: day + "T" + two(6 + ((v * 7 + a) % 15)) + ":" + two((v * 13 + a * 5) % 60) + ":" + two((v * 29 + a * 11) % 60) + "Z",
                helpful,
                reason,
                comment: texts[v % texts.length],
                device: devices[(v + a) % devices.length],
            });
        };
        let given = 0;
        for (let v = 0; v < area.votes; v++) {
            const no = (v * 5) % area.votes < area.noVotes;
            add(v, "2026-05-" + two(1 + ((v * 11 + a * 3) % 31)), !no, no ? area.reasons[given++ % area.reasons.length] : null);
        }
        // Some votes from the weeks before and after
        for (let v = 0; v < 9; v++) {
            const no = (v + a) % 3 === 0;
            add(v, v < 7 ? "2026-04-" + two(12 + ((v * 4 + a) % 18)) : "2026-06-0" + (v - 6), !no, no ? (v % 2 ? O : X) : null);
        }
    });
    votes.sort((x, y) => (x.createdAt < y.createdAt ? 1 : x.createdAt > y.createdAt ? -1 : 0));
    const feedback = votes.map((v, i) => ({ id: "fb_" + (48800 - i), ...v }));
    const channels = [
        { id: "C019", name: "general", memberCount: 412, archived: false },
        { id: "C044", name: "press-office", memberCount: 17, archived: false },
        { id: "C052", name: "web-relaunch-2024", memberCount: 23, archived: true },
        { id: "C061", name: "web-team", memberCount: 9, archived: false },
        { id: "C078", name: "hotline", memberCount: 86, archived: false },
    ];
    let sent = 0;
    return {
        listPages({ topicArea }) {
            return { pages: pages.filter(p => !topicArea || p.topicArea === topicArea) };
        },
        listFeedback({ from, to, cursor }) {
            if (!from || !to || from > to) throw new Error("from and to must be dates, and from must not be after to");
            const found = feedback.filter(f => f.createdAt.slice(0, 10) >= from.slice(0, 10) && f.createdAt.slice(0, 10) <= to.slice(0, 10));
            const start = cursor ? Number(cursor.slice(3)) : 0;
            if (!(start >= 0 && start <= found.length)) throw new Error("Invalid cursor: " + cursor);
            return {
                feedback: found.slice(start, start + 100),
                nextCursor: start + 100 < found.length ? "fc_" + (start + 100) : null,
            };
        },
        listChannels() {
            return { channels };
        },
        postMessage({ channelId, text }) {
            const channel = channels.filter(c => c.id === channelId)[0];
            if (!channel) throw new Error("Unknown channel: " + channelId);
            if (channel.archived) throw new Error("Channel " + channel.name + " is archived");
            if (!text || !text.trim()) throw new Error("The message is empty");
            sent++;
            return { messageId: "msg_" + (70300 + sent), channelId };
        },
    };
}
