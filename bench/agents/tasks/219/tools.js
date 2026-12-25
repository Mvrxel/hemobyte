(now) => {
    // received, name, phone, move-in, message
    const enquiries = [
        ["2026-04-15T18:22:40Z", "Oluwaseun Bright", "07700 900671", "1 June 2026", "Is parking included in the rent?"],
        ["2026-04-14T20:05:13Z", "Callum Reid", "+44 (0)7700 900624", "as soon as possible", "Hi, I start a new job in town in May and would love to see the flat."],
        ["2026-04-14T09:47:55Z", "Hannah Osei", "07700-900-209", "15 May 2026", "Me again, I forgot to say that I have a small dog. Is that a problem?"],
        ["2026-04-13T21:31:02Z", "Hannah Osei", "07700-900-209", "15 May 2026", "Hello, is a viewing on Saturday possible?"],
        ["2026-04-13T07:12:36Z", "Luc Mercier", "+33 6 39 98 12 04", "1 July 2026", "Good morning, I am moving from Lyon for two years. Could we do a video viewing?"],
        ["2026-04-12T16:58:20Z", "Grzegorz Wolny", "(07700) 900455", "1 May 2026", "We are a couple, both working, non-smokers."],
        ["2026-04-12T11:03:49Z", "Marta Fields", "not given", "flexible", "Please send me more photos of the kitchen."],
        ["2026-04-11T19:40:08Z", "Siobhan Kerr", "0044 7700 900 577", "1 June 2026", "Is the second bedroom big enough for a desk and a bed?"],
        ["2026-04-11T08:26:31Z", "Dev Malhotra", "+44 7700 900318", "10 May 2026", "Interested! Free any evening after 6."],
        ["2026-04-10T17:15:00Z", "Pauline Stock", "01632 960288", "1 June 2026", "Please ring me, I don't use chat apps."],
        ["2026-04-09T13:09:44Z", "Amelia Frost", "07700 900142", "1 May 2026", "Lovely flat. How long is the minimum term?"],
        ["2026-04-08T10:51:17Z", "Tess Arnold", "07700900980", "1 May 2026", "Is it still available?"],
    ];
    const portal = { name: "HomeFinder Portal", email: "enquiries@homefinder-portal.co.uk" };
    const mails = enquiries.map(e => ({
        from: portal,
        subject: "New enquiry for Flat 12B, Millrace Court",
        receivedAt: e[0],
        labels: ["Flat 12B"],
        read: e[0] < "2026-04-15",
        text: "You have a new enquiry for your listing Flat 12B, Millrace Court.\n\nName: " + e[1] + "\nPhone: " + e[2] + "\nMove-in: " + e[3] + "\nMessage: " + e[4] + "\n\nReply within 24 hours to keep your fast-reply badge.\nHomeFinder Portal, listing 5518204",
    }));
    mails.push(
        { from: portal, subject: "Your listing is live", receivedAt: "2026-04-08T08:00:12Z", labels: ["Flat 12B"], read: true, text: "Good news! Flat 12B, Millrace Court is now live.\nQuestions? Ring us on 01632 960500." },
        { from: { name: "Millrace Court Management", email: "office@millracecourt.co.uk" }, subject: "Lift maintenance on 22 April", receivedAt: "2026-04-14T14:00:00Z", labels: ["House"], read: true, text: "Dear owners,\n\nthe lift will be out of order on 22 April from 8 am to 1 pm." },
        { from: { name: "Northern Gas", email: "bills@northerngas-supply.co.uk" }, subject: "Your bill is ready", receivedAt: "2026-04-15T06:30:00Z", labels: ["Bills"], read: false, text: "Your bill of 64.18 pounds will be collected on 29 April." },
        { from: { name: "Neil Garside", email: "neil.garside@talkpost.co.uk" }, subject: "Sunday walk", receivedAt: "2026-04-16T07:44:00Z", labels: [], read: false, text: "Are you in? Meeting at the station at ten.\nNeil" }
    );
    mails.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
    mails.forEach((m, i) => { m.id = "mail_" + (90440 - i * 13); });
    // phone, saved name, last message, last incoming message, its text, unread
    const rows = [
        ["+447700900624", null, "2026-04-16T11:58:21Z", "2026-04-16T11:58:21Z", "Hi, Callum here. Would tomorrow at 5 work for a viewing?", 1],
        ["+447700900031", "Mum", "2026-04-16T10:20:07Z", "2026-04-16T10:19:40Z", "Did you find somebody for the flat?", 0],
        ["+447700900733", null, "2026-04-16T09:02:55Z", "2026-04-16T09:02:55Z", "Your parcel driver here, nobody home. I left it with number 9", 1],
        ["+447700900861", null, "2026-04-15T19:33:18Z", "2026-04-15T19:33:18Z", "hi is the flat still free? saw it on the board at the library", 1],
        ["+447700900209", null, "2026-04-15T17:06:42Z", "2026-04-15T16:50:09Z", "Great, see you on Saturday at 11 then!", 0],
        ["+33639981204", null, "2026-04-15T08:15:30Z", "2026-04-15T08:15:30Z", "Hello, this is Luc. I am free for a video call on Friday after 18:00 your time.", 0],
        ["+447700900088", "Kev Plumber", "2026-04-14T15:41:00Z", "2026-04-14T15:41:00Z", "Tap is done, invoice follows", 0],
        ["+447700900577", null, "2026-04-14T12:28:36Z", "2026-04-14T12:11:02Z", "Could you measure the second bedroom for me please?", 0],
        ["+447700900455", null, "2026-04-13T18:45:19Z", "2026-04-13T18:45:19Z", "Good evening, we wrote on the portal. Is the 1st of May possible?", 0],
        ["+447700900142", null, "2026-04-13T17:20:51Z", "2026-04-13T17:02:33Z", "Thanks! 12 months is fine for me.", 0],
        ["+447700900318", null, "2026-04-13T09:37:04Z", "2026-04-13T09:37:04Z", "Dev here from the portal, any slot tonight or tomorrow after 6?", 0],
        ["+447700900980", null, "2026-04-13T08:30:00Z", "2026-04-09T20:14:47Z", "Sorry, we have found something else. Thank you!", 0],
        ["+447700900055", "Neil Garside", "2026-04-12T18:00:26Z", "2026-04-12T18:00:26Z", "Sunday walk next week?", 0],
        ["+447700900290", null, "2026-04-02T11:09:13Z", null, null, 0],
        ["+447700900912", null, "2026-03-21T14:55:38Z", "2026-03-21T14:55:38Z", "Is the bike still for sale?", 0],
    ];
    const chats = rows.map((r, i) => ({
        id: "chat_" + (311 + i * 8),
        phone: r[0],
        contactName: r[1],
        lastMessageAt: r[2],
        lastIncomingAt: r[3],
        lastIncomingText: r[4],
        unreadCount: r[5],
        muted: i === 12,
    }));
    return {
        listMails({ label, page = 1 } = {}) {
            const found = mails.filter(m => !label || m.labels.indexOf(label) >= 0);
            return { mails: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        listChats() {
            return { chats };
        },
    };
}
