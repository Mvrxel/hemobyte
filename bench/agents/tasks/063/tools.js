(now) => {
    const form = (name, email, phone, date, guests, message) =>
        "Name: " + name + "\nEmail: " + email + "\nPhone: " + phone + "\nEvent date: " + date + "\nGuests: " + guests + "\nMessage: " + message;
    const site = { name: "Dora the Bus website", address: "forms@dorathebus.example" };

    // received, from, subject, unread, body, attachments
    const rows = [
        ["2026-02-13T18:22:00Z", site, "Website enquiry", false, form("Alastair Boyd", "a.boyd@example.com", "07700 900871", "18/07/2026", "45", "Do you go as far as Northumberland?"), []],
        ["2026-02-15T20:05:00Z", site, "Website enquiry", false, form("Charlotte Emmerson", "charlotte.e@example.net", "07700 900862", "30/05/2026", "70", "Wedding in Harrogate, church to barn, about 6 miles."), []],
        ["2026-02-16T07:41:00Z", site, "Website enquiry", false, form("Priyanka Nair", "priyanka.nair@example.com", "07700 900412", "13/06/2026", "about 60", "Hi! Getting married at Bolton Abbey, need the bus from Skipton station and back again at midnight if you do that."), []],
        ["2026-02-16T09:10:00Z", { name: "Northern Vehicle Insurance", address: "renewals@nvi.example" }, "Your renewal is due on 14 March", true, "Dear customer,\n\nYour policy for one heritage vehicle is due for renewal on 14 March 2026.\nPlease check the enclosed schedule.\n\nKind regards\nNorthern Vehicle Insurance", [{ fileName: "schedule.pdf", sizeKb: 212 }]],
        ["2026-02-16T12:33:00Z", site, "Website enquiry", false, form("Joe Sutcliffe", "joe.sutcliffe@example.com", "+447700900377", "25/04/2026", "38", "My dad's 70th. Pub crawl round the Dales, five stops."), []],
        ["2026-02-16T12:35:00Z", site, "Website enquiry", false, form("Joe Sutcliffe", "joe.sutcliffe@example.com", "+447700900377", "25/04/2026", "38", "My dad's 70th. Pub crawl round the Dales, five stops."), []],
        ["2026-02-16T21:58:00Z", site, "Website enquiry", false, form("Megan O'Rourke", "megan.orourke@example.org", "0044 7700 900 218", "5/9/2026", "80-90", "Is Dora ok on narrow lanes? The venue is up a farm track.\nAlso how much deposit do you take?"), []],
        ["2026-02-17T08:15:00Z", { name: "Alastair Boyd", address: "a.boyd@example.com" }, "Re: Website enquiry", false, "Hi Gemma,\n\nthanks for the quick answer, that price is fine for us. Can you hold 18 July?\n\nAlastair", []],
        ["2026-02-17T10:47:00Z", site, "Website enquiry", false, form("Hollins Primary School", "office@hollins.example", "(07700) 900561", "03/07/2026", "52 children + 6 staff", "Leavers' trip to the seaside. Do you have seat belts?"), []],
        ["2026-02-17T13:26:00Z", { name: "Skipton Tyres", address: "accounts@skiptontyres.example" }, "Invoice 20417", true, "Hello,\n\nplease find attached our invoice for two front tyres.\n\nThanks\nSkipton Tyres", [{ fileName: "invoice-20417.pdf", sizeKb: 88 }]],
        ["2026-02-17T19:02:00Z", site, "Website enquiry", true, form("Daniel & Sofia", "sofia.marchetti@example.com", "07700900734", "20/06/2026", "55", "Two trips from the registry office in Ilkley, first at 1pm."), []],
        ["2026-02-17T22:40:00Z", site, "Website enquiry", true, form("Tanya Whitlock", "tanya.whitlock@example.net", "", "11/12/2026", "30ish", "Works Christmas do. Please mail, I can't take calls at work."), []],
        ["2026-02-18T07:55:00Z", site, "Website enquiry", true, form("Priyanka Nair", "priyanka.nair@example.com", "07700 900412", "13/06/2026", "about 75", "Sorry, sent this on Monday already but the numbers have gone up! Rest is the same."), []],
        ["2026-02-18T11:19:00Z", { name: "Dales Wedding Fair", address: "stands@daleswedding.example" }, "Stand 14 confirmed", true, "Hi both,\n\nyour stand is confirmed for Sunday 22 March. Set-up from 8am.\n\nSee you there!\nLorna", []],
        ["2026-02-18T15:34:00Z", site, "Website enquiry", true, form("Gareth Pugh-Jones", "gareth.pj@example.com", "+44 (0)7700 900695", "22/08/2026", "64", "Wedding near Grassington, pick up at 12.30. Is the top deck open in the rain?"), []],
        ["2026-02-18T20:11:00Z", site, "Website enquiry", true, form("Aisha Karim", "aisha.karim@example.com", "07700-900-583", "16/05/2026", "40", "Henna party, would like to decorate the inside ourselves."), []],
        ["2026-02-19T06:48:00Z", site, "Website enquiry", true, form("Ruth Ackroyd", "ruthackroyd@example.org", "07700 900 649", "27/06/2026", "72", "Golden wedding. Several guests with walking sticks, how high is the step?"), []],
    ];
    const mails = rows.map((r, i) => ({
        id: "m-" + (58211 + i * 17),
        from: r[1],
        to: ["hello@dorathebus.example"],
        subject: r[2],
        receivedAt: r[0],
        body: r[4],
        attachments: r[5],
        unread: r[3],
    }));
    const has = (text, part) => !part || text.toLowerCase().indexOf(part.toLowerCase()) >= 0;

    return {
        searchMail({ subject, from, since, limit = 50 }) {
            const found = mails.filter(m => has(m.subject, subject) && has((m.from.name || "") + " " + m.from.address, from) && (!since || m.receivedAt >= since));
            return {
                mails: found.reverse().slice(0, limit).map(m => ({
                    id: m.id, from: m.from, subject: m.subject, receivedAt: m.receivedAt, snippet: m.body.split("\n").join(" ").slice(0, 80), unread: m.unread,
                })),
            };
        },
        getMail({ id }) {
            const m = mails.find(x => x.id === id);
            if (!m) throw new Error("No mail with id " + id);
            return { id: m.id, from: m.from, to: m.to, subject: m.subject, receivedAt: m.receivedAt, body: m.body, attachments: m.attachments };
        },
    };
}
