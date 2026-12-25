(now) => {
    // name, email, plan, cancelled at, paid until, chat: 0 no account, 1 account, 2 in the supporters channel, address in the chat
    const rows = [
        ["Margaret Olds", "margaret.olds@talkpost.co.uk", "yearly", null, "2026-09-14", 2],
        ["Keith Mallory", "k.mallory@homeinbox.net", "yearly", "2026-03-02", "2026-08-01", 2],
        ["Derek Voss", "derek.voss@mailhaven.com", "monthly", "2026-02-27", "2026-03-15", 2],
        ["Priyanka Shah", "priyanka@shahceramics.co.uk", "monthly", null, "2026-06-02", 2],
        ["Alan Pickering", "alan.pickering@talkpost.co.uk", "yearly", null, "2027-01-20", 1],
        ["Fergus Lyle", "fergus.lyle@northlight.io", "monthly", null, "2026-06-11", 2, "Fergus.Lyle@northlight.io"],
        ["Noreen Casey", "noreencasey@homeinbox.net", "yearly", null, "2026-11-30", 0],
        ["Tessa Wragg", "tessa.wragg@quillmail.org", "monthly", null, "2026-05-28", 2],
        ["Bruno Keller", "bruno.keller@mailhaven.com", "yearly", null, "2026-12-08", 2],
        ["Annika Sund", "annika.sund@northlight.io", "yearly", "2026-01-10", "2026-04-22", 2],
        ["Joan Birtles", "joan@birtlesfamily.uk", "monthly", null, "2026-06-07", 2],
        ["Rob Tanner", "rob.tanner@talkpost.co.uk", "monthly", null, "2026-06-05", 2, "rob@tannerprints.co.uk"],
        ["Sadie Munro", "sadie.munro@quillmail.org", "yearly", null, "2027-03-03", 2],
        ["Howard Teale", "h.teale@homeinbox.net", "monthly", "2025-11-18", "2025-12-06", 0],
        ["Grace Adeyemi", "Grace.Adeyemi@mailhaven.com", "monthly", null, "2026-06-13", 1, "grace.adeyemi@mailhaven.com"],
        ["Ivan Petrov", "ivan.petrov@northlight.io", "monthly", null, "2026-05-31", 2],
        ["Ursula Penn", "ursula.penn@talkpost.co.uk", "monthly", "2026-05-12", "2026-06-04", 2],
        ["Bill Ostler", "bill.ostler@talkpost.co.uk", "yearly", null, "2026-07-19", 0],
        ["Catrin Howells", "catrin.howells@quillmail.org", "yearly", null, "2026-10-25", 2],
        ["Lena Hoffmann", "lena.hoffmann@mailhaven.com", "yearly", null, "2027-05-02", 1],
        ["Marcus Boyd", "marcus@boydandsons.co.uk", "monthly", null, "2026-06-16", 2],
        ["Peter Lomax", "peter.lomax@homeinbox.net", "monthly", null, "2026-05-09", 2],
        [null, "dw.birding@quillmail.org", "monthly", null, "2026-06-09", 0],
        ["Wendy Carr", "wendy.carr@talkpost.co.uk", "yearly", null, "2026-08-27", 2],
        ["Oliver Stent", "oliver.stent@northlight.io", "monthly", null, "2026-06-01", 2],
        ["Yasmin Farouk", "yasmin.farouk@mailhaven.com", "yearly", null, "2027-02-11", 0],
        ["Dorothy Quill", "dorothy.quill@homeinbox.net", "yearly", null, "2026-09-30", 2],
        ["Simon Tully", "simon.tully@quillmail.org", "monthly", "2026-05-14", "2026-06-11", 1],
        ["Aoife Brennan", "aoife.brennan@northlight.io", "monthly", null, "2026-06-15", 2],
        ["Ravi Menon", "ravi.menon@mailhaven.com", "yearly", null, "2026-11-05", 2],
        ["Clare Dunmore", "clare@dunmoregarden.co.uk", "yearly", "2026-01-30", "2026-03-17", 1],
        ["Stuart Neal", "stuart.neal@talkpost.co.uk", "monthly", null, "2026-05-26", 2],
        ["Ilse de Wit", "ilse.dewit@mailhaven.com", "yearly", null, "2027-04-08", 2],
        ["Tom Ackroyd", "tom.ackroyd@homeinbox.net", "monthly", null, "2026-06-18", 2],
        ["Rhona Baird", "rhona.baird@quillmail.org", "monthly", null, "2026-06-10", 2],
        ["Hugh Santer", "hugh.santer@northlight.io", "yearly", null, "2026-06-29", 2],
    ];
    const first = ["Amy", "Brian", "Carol", "Dennis", "Elsie", "Frank", "Gillian", "Harry", "Irene", "Jack"];
    const last = ["Barlow", "Cole", "Dyer", "Eastwood", "Firth", "Goddard", "Hale", "Ingram"];
    const hosts = ["talkpost.co.uk", "mailhaven.com", "homeinbox.net"];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const subscribers = [];
    const people = [
        ["Helen Marsh", "helen@marshandhedge.co.uk", 2],
        ["Jess Okoro", "jess.okoro@northlight.io", 2],
        ["Holly Brandt", "holly.brandt@mailhaven.com", 2],
    ];
    const subscribe = (name, email, plan, cancelled, until) => {
        const n = subscribers.length;
        subscribers.push({
            id: "sub_" + (30011 + n * 7),
            email, name, plan,
            subscribedAt: (n < 60 ? "2024-" : "2025-") + two(1 + Math.floor((n % 60) / 5)) + "-" + two(2 + (n % 5) * 5) + "T10:" + two((n * 13) % 60) + ":00Z",
            cancelledAt: cancelled ? cancelled + "T18:20:00Z" : null,
            paidUntil: until ? until + "T00:00:00Z" : null,
            emailsOpenedLast30Days: (n * 5) % 9,
        });
    };
    for (let i = 0; i < 80; i++) {
        const f = first[i % 10], l = last[Math.floor(i / 10)];
        const email = f.toLowerCase() + "." + l.toLowerCase() + "@" + hosts[i % 3];
        subscribe(i % 9 === 4 ? null : f + " " + l, email, "free", null, null);
        if (i % 4 === 1) people.push([f + " " + l, email, 1]);
        if (i % 2 === 0 && rows[i / 2]) {
            const r = rows[i / 2];
            subscribe(r[0], r[1], r[2], r[3], r[4]);
            if (r[5]) people.push([r[0], r[6] || r[1], r[5]]);
        }
        if (i === 51) subscribe("Holly Brandt", "holly.brandt@mailhaven.com", "free", null, null);
        if (i === 60) subscribe("Jess Okoro", "jess.okoro@northlight.io", "free", null, null);
    }
    const users = people.map((p, i) => ({
        id: "U0" + (4100 + i * 17),
        displayName: i % 3 === 0 ? p[0].split(" ")[0].toLowerCase() : p[0],
        realName: p[0],
        email: p[1],
        role: i === 0 ? "owner" : i === 1 ? "admin" : "member",
        isBot: false,
        deactivated: false,
        joinedAt: "2025-" + two(1 + (i % 12)) + "-" + two(1 + (i % 27)) + "T12:00:00Z",
    }));
    const supporters = users.filter((u, i) => people[i][2] === 2).map(u => u.id);
    users.splice(20, 0, {
        id: "U0B001", displayName: "welcome-bot", realName: null, email: null, role: "member", isBot: true, deactivated: false, joinedAt: "2025-01-04T09:00:00Z",
    });
    users.splice(33, 0, {
        id: "U09313", displayName: "Colin Reeve", realName: "Colin Reeve", email: "colin.reeve@talkpost.co.uk", role: "member", isBot: false, deactivated: true, joinedAt: "2025-02-19T12:00:00Z",
    });
    const everyone = users.filter(u => !u.deactivated).map(u => u.id);
    const members = {
        C0101: everyone,
        C0102: everyone.filter((id, i) => i % 3 !== 1),
        C0107: supporters,
        C0110: everyone.slice(0, 2),
    };
    const channels = [
        { id: "C0101", name: "general", isPrivate: false, memberCount: members.C0101.length, topic: "Say hello" },
        { id: "C0102", name: "sightings", isPrivate: false, memberCount: members.C0102.length, topic: "What have you seen, and where?" },
        { id: "C0107", name: "supporters", isPrivate: true, memberCount: members.C0107.length, topic: "Thank you for paying for Marsh & Hedge" },
        { id: "C0110", name: "team", isPrivate: true, memberCount: members.C0110.length, topic: null },
    ];
    const cut = (list, cursor, size) => {
        const start = cursor ? Number(cursor.slice(4)) : 0;
        if (!(start >= 0)) throw new Error("Invalid cursor: " + cursor);
        return { items: list.slice(start, start + size), nextCursor: start + size < list.length ? "cur_" + (start + size) : null };
    };
    return {
        listSubscribers({ page = 1 } = {}) {
            return { subscribers: subscribers.slice((page - 1) * 50, page * 50), page, totalPages: Math.ceil(subscribers.length / 50) };
        },
        listChannels() {
            return { channels };
        },
        listChannelMembers({ channelId, cursor }) {
            if (!members[channelId]) throw new Error("Channel not found: " + channelId);
            const part = cut(members[channelId], cursor, 25);
            return { userIds: part.items, nextCursor: part.nextCursor };
        },
        listUsers({ cursor } = {}) {
            const part = cut(users, cursor, 40);
            return { users: part.items, nextCursor: part.nextCursor };
        },
    };
}
