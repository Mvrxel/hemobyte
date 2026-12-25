(now) => {
    const rows = [
        ["2026-02-24T19:02:11Z", "Marion Pell", "text", "Lovely sound tonight everyone, the Fauré is really coming together."],
        ["2026-02-24T19:20:45Z", "Colin Ashby", "text", "Tenors survived, just about"],
        ["2026-02-26T08:15:03Z", "Geoff Tull", "text", "Has anyone picked up a grey scarf from the back row?"],
        ["2026-02-26T09:41:30Z", "Hilary Fenn", "photo", "This one? It's in my car"],
        ["2026-03-03T17:55:12Z", "Marion Pell", "text", "Hall is confirmed until July. For keys and parking write to bookings@stannes-hall.org.uk, not to me please!"],
        ["2026-03-03T18:04:52Z", "Fiona Oduya", "text", "Brilliant, thanks Marion"],
        ["2026-03-05T21:37:19Z", "Tomasz Zielinski", "voice", null],
        ["2026-03-08T18:32:08Z", "Marion Pell", "text", "Hello all, I'm starting a small email newsletter with rehearsal dates and concert news. If you'd like to get it, please post your email address here."],
        ["2026-03-08T18:36:40Z", "Brenda Whitlock", "text", "brenda.whitlock@talkpost.co.uk"],
        ["2026-03-08T18:41:02Z", "Colin Ashby", "text", "Mine is colin.ashby57@mailhaven.com, thanks Marion"],
        ["2026-03-08T18:44:27Z", "Priya Raman", "text", "priya_raman@northlight.io 😊"],
        ["2026-03-08T19:03:55Z", "Geoff Tull", "text", "Good idea. g.tull@talkpost.co.uk."],
        ["2026-03-08T19:10:31Z", "Keith Whitlock", "text", "Same as Brenda, we share one: brenda.whitlock@talkpost.co.uk"],
        ["2026-03-08T19:48:16Z", "Sheila Baxter", "text", "sheila.baxter@homeinbox.net and Ron is ron@baxterjoinery.co.uk"],
        ["2026-03-08T20:22:09Z", "Nadia Elamin", "text", "I thought I was on a list already? Just in case: nadia.elamin@mailhaven.com"],
        ["2026-03-08T21:15:44Z", "Owen Pryce", "text", "Owen.Pryce@Mailhaven.com"],
        ["2026-03-09T07:30:12Z", "Lorna Tait", "text", "No newsletter for me thanks, I get enough mail as it is. I'll keep reading along here"],
        ["2026-03-09T08:05:50Z", "Tomasz Zielinski", "text", "Email: t.zielinski+choir@northlight.io"],
        ["2026-03-09T08:06:33Z", "Tomasz Zielinski", "photo", null],
        ["2026-03-09T12:18:21Z", "Hilary Fenn", "text", "hilary.f@homeinbox.net (please not my work address, they read everything)"],
        ["2026-03-09T13:02:47Z", "Judith Marlowe", "text", "Judith Marlowe <judith-marlowe@quillmail.org>"],
        ["2026-03-09T16:40:05Z", "Gareth Nunn", "text", "@Marion are we @ the hall or the school this Thursday?"],
        ["2026-03-09T17:12:38Z", "Marion Pell", "text", "@Gareth the hall, 7.30 as always"],
        ["2026-03-10T06:58:14Z", "Fiona Oduya", "text", "Morning! fiona.oduya@stmarys-primary.sch.uk"],
        ["2026-03-10T10:27:59Z", "Owen Pryce", "text", "owen.pryce@mailhaven.com - did this go through on Sunday? My signal is awful out here"],
        ["2026-03-10T10:31:20Z", "Marion Pell", "text", "It did Owen, you're on"],
        ["2026-03-10T18:09:42Z", "Lorna Tait", "voice", null],
        ["2026-03-11T09:14:06Z", "Martin Leighton", "text", "Bit late sorry:\nmartin@martinleighton.me.uk\nor text me if anything is urgent"],
        ["2026-03-11T19:55:30Z", "Marion Pell", "text", "Thank you all! First one goes out tonight."],
    ];
    const thumbs = { 0: 6, 4: 9, 7: 11, 16: 2, 28: 7 };
    const messages = rows.map((r, i) => ({
        id: "msg_" + (70412 + i * 3),
        sentAt: r[0],
        senderName: r[1],
        kind: r[2],
        text: r[3],
        replyToId: i === 3 ? "msg_" + (70412 + 2 * 3) : null,
        reactions: thumbs[i] ? [{ emoji: "👍", count: thumbs[i] }] : [],
    }));
    return {
        readChat({ since = "2026-02-09T20:10:00Z" } = {}) {
            return {
                chatName: "St Anne's Community Choir",
                memberCount: 34,
                messages: messages.filter(m => m.sentAt >= since),
            };
        },
    };
}
