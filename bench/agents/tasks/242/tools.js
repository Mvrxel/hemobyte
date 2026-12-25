(now) => {
    const topics = [
        { id: "top_conn", name: "No connection", createdOn: "2021-05-10" },
        { id: "top_slow", name: "Slow speed", createdOn: "2021-05-10" },
        { id: "top_bill", name: "Bills and payments", createdOn: "2021-05-10" },
        { id: "top_wifi", name: "Router and Wi-Fi", createdOn: "2021-05-10" },
        { id: "top_new", name: "New connection", createdOn: "2021-05-10" },
        { id: "top_move", name: "Moving house", createdOn: "2022-02-01" },
        { id: "top_storm", name: "Storm damage", createdOn: "2026-01-09" },
    ];
    const subjects = {
        top_conn: ["No internet since this morning", "Line dead again", "Red light on the box"],
        top_slow: ["Very slow in the evening", "Video calls keep freezing"],
        top_bill: ["Question about my bill", "Direct debit went out twice", "Change of bank account"],
        top_wifi: ["Wi-Fi does not reach the kitchen", "New router, how do I set it up?", "Forgot the Wi-Fi password"],
        top_new: ["Can you connect our croft?", "Connection for the holiday cottage"],
        top_move: ["Moving to Stromness in spring", "Taking over the line from my aunt"],
        top_storm: ["Pole down at the road end", "Cable hanging off the gable"],
        none: ["Hello", "Question", "Call back please"],
    };
    // Shortest first reply and spread, in minutes
    const speed = { top_conn: [35, 200], top_slow: [242, 900], top_bill: [500, 2100], top_wifi: [90, 700], top_new: [902, 3000], top_move: [600, 1500], top_storm: [22, 160], none: [300, 1300] };
    // How often each topic comes up in a month, out of a run of enquiries
    const mixes = {
        usual: ["top_conn", "top_wifi", "top_bill", "top_slow", "top_wifi", "top_bill", "top_conn", "top_new", "top_wifi", "top_slow", "top_bill", "top_wifi", "top_move", "top_conn", "top_wifi", "none", "top_slow"],
        stormy: ["top_conn", "top_wifi", "top_conn", "top_bill", "top_storm", "top_conn", "top_slow", "top_wifi", "top_bill", "top_conn", "top_new", "top_storm", "top_wifi", "top_conn", "top_slow", "top_bill", "top_move", "top_conn", "top_new"],
    };
    // month, first day, number of days, enquiries, mix
    const months = [["2025-11", 17, 14, 41, "usual"], ["2025-12", 1, 31, 97, "usual"], ["2026-01", 1, 8, 27, "usual"], ["2026-01", 9, 23, 116, "stormy"], ["2026-02", 1, 3, 9, "usual"]];
    const volunteers = ["Isla", "Magnus", "Freya", "Erlend"];
    const channels = ["phone", "email", "web_form", "phone", "email"];
    const two = n => (n < 10 ? "0" + n : "" + n);

    const enquiries = [];
    for (const [month, firstDay, days, count, mix] of months) {
        for (let k = 0; k < count; k++) {
            const day = firstDay + Math.floor((k * days) / count);
            const topic = mixes[mix][(k * 5) % mixes[mix].length];
            const texts = subjects[topic];
            enquiries.push({
                topic, k,
                subject: texts[k % texts.length],
                openedAt: month + "-" + two(day) + "T" + two(8 + ((k * 5) % 12)) + ":" + two((k * 17) % 60) + ":00Z",
            });
        }
    }
    enquiries.sort((a, b) => (a.openedAt < b.openedAt ? -1 : a.openedAt > b.openedAt ? 1 : 0));
    const latest = {}; // the last enquiry of each topic that was not merged
    const list = enquiries.map(({ topic, k, subject, openedAt }, i) => {
        const mergedIntoId = i % 21 === 8 && latest[topic] ? latest[topic] : null;
        const unanswered = i % 34 === 12 || i > enquiries.length - 4;
        const [shortest, spread] = speed[topic];
        if (!mergedIntoId) latest[topic] = "ENQ-" + (5200 + i);
        return {
            id: "ENQ-" + (5200 + i), memberId: "MB-" + (1000 + ((i * 47) % 390)), subject, topicId: topic === "none" ? null : topic, channel: channels[k % 5], openedAt,
            firstReplyMinutes: mergedIntoId || unanswered ? null : shortest + ((k * 83 + i * 29) % spread),
            mergedIntoId,
            handledBy: unanswered ? null : volunteers[(i * 3 + k) % 4],
        };
    });

    return {
        listEnquiries({ from, to, page = 1 }) {
            const found = list.filter(e => e.openedAt.slice(0, 10) >= from && e.openedAt.slice(0, 10) <= to);
            return { enquiries: found.slice((page - 1) * 50, page * 50), page, pageCount: Math.max(1, Math.ceil(found.length / 50)) };
        },
        listTopics() {
            return { topics };
        },
    };
}
