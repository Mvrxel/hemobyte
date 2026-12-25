(now) => {
    const campaigns = [
        { id: "cmp_0120", name: "January newsletter", subject: "(no subject yet)", status: "draft", sendAt: null, recipients: 0 },
        { id: "cmp_0119", name: "Christmas greetings", subject: "Happy holidays from all of us backstage", status: "scheduled", sendAt: "2026-12-17T15:00:00Z", recipients: 64 },
        { id: "cmp_0118", name: "December newsletter", subject: "Auditions for our spring play", status: "sent", sendAt: "2026-12-03T15:00:00Z", recipients: 64 },
        { id: "cmp_0117", name: "Second November newsletter", subject: "Thank you for a sold-out weekend!", status: "sent", sendAt: "2026-11-19T15:00:00Z", recipients: 64 },
        { id: "cmp_0115", name: "November newsletter", subject: "One week to opening night", status: "sent", sendAt: "2026-11-05T15:00:00Z", recipients: 63 },
        { id: "cmp_0113", name: "Second October newsletter", subject: "Tickets for Arsenic and Old Lace are on sale", status: "sent", sendAt: "2026-10-22T14:00:00Z", recipients: 63 },
        { id: "cmp_0112", name: "October newsletter", subject: "We need hands for the set", status: "sent", sendAt: "2026-10-08T14:00:00Z", recipients: 62 },
        { id: "cmp_0110", name: "Second September newsletter", subject: "Meet the cast", status: "sent", sendAt: "2026-09-24T14:00:00Z", recipients: 61 },
        { id: "cmp_0108", name: "September newsletter", subject: "Back from summer: what's on this season", status: "sent", sendAt: "2026-09-10T14:00:00Z", recipients: 60 },
        { id: "cmp_0107", name: "June newsletter", subject: "Season finale and strawberry social", status: "sent", sendAt: "2026-06-18T14:00:00Z", recipients: 60 },
    ];
    // Hours to add to the local clock to get UTC, and the day of sending with the days after it.
    const sends = [
        ["cmp_0118", 5, ["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"]],
        ["cmp_0117", 5, ["2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23"]],
        ["cmp_0115", 5, ["2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09"]],
        ["cmp_0113", 4, ["2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25", "2026-10-26"]],
        ["cmp_0112", 4, ["2026-10-08", "2026-10-09", "2026-10-10", "2026-10-11", "2026-10-12"]],
        ["cmp_0110", 4, ["2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27", "2026-09-28"]],
        ["cmp_0108", 4, ["2026-09-10", "2026-09-11", "2026-09-12", "2026-09-13", "2026-09-14"]],
        ["cmp_0107", 4, ["2026-06-18", "2026-06-19", "2026-06-20", "2026-06-21", "2026-06-22"]],
    ];
    const hours = [20, 7, 12, 20, 10, 21, 18, 7, 20, 13, 8, 19, 20, 12, 22, 7, 11, 20, 21, 15, 9, 12, 19, 17, 20, 6, 10, 16, 21, 8, 14];
    const devices = ["phone", "phone", "desktop", "phone", "tablet"];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const opens = {};
    sends.forEach(([campaignId, shift, days], c) => {
        const list = [];
        const add = (person, day, hour, minute, second) => {
            const utc = hour + shift;
            const date = days[utc >= 24 ? day + 1 : day];
            list.push({
                campaignId,
                contactId: "ct_" + (3104 + person * 9),
                openedAt: date + "T" + two(utc % 24) + ":" + two(minute) + ":" + two(second) + "Z",
                device: devices[person % devices.length],
            });
        };
        const readers = 41 - (c % 3) * 2;
        for (let i = 0; i < readers; i++) {
            const person = (i * 7 + c * 4) % 60;
            const hour = hours[(i * 4 + c * 5) % hours.length];
            let day = i % 5 < 3 ? 0 : i % 5 - 2;
            if (day === 0 && hour < 10) day = 1;
            add(person, day, hour, (i * 13 + c * 7) % 60, (i * 29 + 11) % 60);
            if (i % 4 === 1) add(person, day + 1, 12, (i * 17 + 5) % 60, (i * 7) % 60);
            if (i % 8 === 1) add(person, day + 1, 17, (i * 11 + 2) % 60, (i * 19) % 60);
        }
        list.sort((a, b) => (a.openedAt < b.openedAt ? 1 : a.openedAt > b.openedAt ? -1 : 0));
        opens[campaignId] = list;
    });
    return {
        getAccount() {
            return { id: "acc_5521", organisation: "Otonabee Community Players", timeZone: "America/Toronto", plan: "Free (up to 500 contacts)", contacts: 64 };
        },
        listCampaigns({ status }) {
            return { campaigns: campaigns.filter(c => !status || c.status === status) };
        },
        listOpens({ campaignId, page = 1 }) {
            if (!campaigns.some(c => c.id === campaignId)) throw new Error("Unknown campaign: " + campaignId);
            const list = opens[campaignId] || [];
            return {
                opens: list.slice((page - 1) * 50, page * 50),
                nextPage: page * 50 < list.length ? page + 1 : null,
                total: list.length,
            };
        },
    };
}
