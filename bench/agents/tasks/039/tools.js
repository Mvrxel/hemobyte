(now) => {
    const cat = { name: "Catherine Bell", email: "catherine@lowerhayfarm.co.uk" };
    const piotr = { name: "Piotr Nowak", email: "piotr@nowakroofing.co.uk" };
    const jo = { name: "Jo Prosser", email: "jo.prosser@quillmail.org" };
    const ins = { name: "Hereford Farm Mutual Claims", email: "claims@hfmutual.co.uk" };
    const catSig = "-- \nCatherine Bell\nLower Hay Farm, near Kington\n01632 960417";
    const piotrSig = "--\nPiotr Nowak\nNowak Roofing Ltd - slate, tile and lead\nMobile 07700 900386\nwww.nowakroofing.co.uk";
    const lines = (...a) => a.join("\n");
    const threads = [
        {
            id: "thr_5b20", subject: "Barn roof, storm damage", labels: ["Farm"],
            messages: [
                {
                    sentAt: "2026-01-12T09:14:00Z", from: cat, to: [piotr], attachments: [{ fileName: "barn-east-side.jpg", sizeBytes: 2841077 }],
                    text: lines(
                        "Hello Mr Nowak,",
                        "",
                        "The storm on Friday night took a good part of the slates off the east side of our barn. I count about forty missing, and the rain is coming in over the hay.",
                        "Could you come and have a look this week?",
                        "",
                        "Kind regards",
                        "Catherine Bell",
                        "",
                        catSig),
                },
                {
                    sentAt: "2026-01-12T17:40:00Z", from: piotr, to: [cat], attachments: [],
                    text: lines(
                        "Hello Mrs Bell,",
                        "",
                        "sorry to hear that, we have had a lot of calls since Friday. I can be with you on Wednesday at about 2 pm.",
                        "Please do not go up there yourself, the battens may be loose.",
                        "",
                        "Piotr",
                        "",
                        piotrSig,
                        "",
                        "On 12 Jan 2026 at 09:14, Catherine Bell wrote:",
                        "> Hello Mr Nowak,",
                        ">",
                        "> The storm on Friday night took a good part of the slates off the east side of our barn. I count about forty missing, and the rain is coming in over the hay.",
                        "> Could you come and have a look this week?",
                        ">",
                        "> Kind regards",
                        "> Catherine Bell",
                        ">",
                        "> -- ",
                        "> Catherine Bell",
                        "> Lower Hay Farm, near Kington",
                        "> 01632 960417"),
                },
                {
                    sentAt: "2026-01-15T08:25:00Z", from: cat, to: [piotr], attachments: [],
                    text: lines(
                        "Dear Piotr,",
                        "",
                        "thank you for coming out yesterday. Three questions before I ring the insurance:",
                        "",
                        "Can you cover the hole until the repair starts?",
                        "How long will the repair take?",
                        "Could you send me the photos you took from the ladder?",
                        "",
                        "Best wishes",
                        "Catherine",
                        "",
                        catSig),
                },
                {
                    sentAt: "2026-01-16T18:52:00Z", from: piotr, to: [cat],
                    attachments: [{ fileName: "IMG_2207.jpg", sizeBytes: 3310452 }, { fileName: "IMG_2209.jpg", sizeBytes: 3127718 }, { fileName: "IMG_2214.jpg", sizeBytes: 2987340 }],
                    text: lines(
                        "Hello Catherine, my answers are below.",
                        "",
                        "On 15 Jan 2026 at 08:25, Catherine Bell wrote:",
                        "> thank you for coming out yesterday. Three questions before I ring the insurance:",
                        ">",
                        "> Can you cover the hole until the repair starts?",
                        "",
                        "Yes, we will put a tarpaulin over it on Monday morning. That is 180 pounds.",
                        "",
                        "> How long will the repair take?",
                        "",
                        "About four days with two men, if it stays dry.",
                        "",
                        "> Could you send me the photos you took from the ladder?",
                        "",
                        "They are enclosed. On the second one you can see that two rafters are cracked as well.",
                        "",
                        piotrSig),
                },
                {
                    sentAt: "2026-01-26T11:05:00Z", from: piotr, to: [cat], attachments: [{ fileName: "Quote-2026-014.pdf", sizeBytes: 88213 }],
                    text: lines(
                        "Hello Catherine,",
                        "",
                        "here is the quote: 4,360 pounds plus VAT for 46 slates, two rafters, new battens and lead on the ridge. The tarpaulin is included.",
                        "We could start on 9 February.",
                        "",
                        "Piotr",
                        "",
                        piotrSig),
                },
                {
                    sentAt: "2026-01-27T14:31:00Z", from: cat, to: [piotr], attachments: [],
                    text: lines(
                        "Dear Piotr,",
                        "",
                        "that is fine, please go ahead on 9 February. The insurance has given us a claim number, HF-2291. Could you put it on the invoice?",
                        "",
                        "Catherine",
                        "",
                        "On 26 Jan 2026 at 11:05, Piotr Nowak wrote:",
                        "> Hello Catherine,",
                        ">",
                        "> here is the quote: 4,360 pounds plus VAT for 46 slates, two rafters, new battens and lead on the ridge. The tarpaulin is included.",
                        "> We could start on 9 February.",
                        ">",
                        "> Piotr"),
                },
                {
                    sentAt: "2026-02-13T16:20:00Z", from: piotr, to: [cat], attachments: [{ fileName: "Invoice-2026-031.pdf", sizeBytes: 91544 }],
                    text: lines(
                        "Hello Catherine,",
                        "",
                        "we finished this afternoon. It took 51 slates in the end, but the price stays as agreed. The invoice with your claim number is enclosed.",
                        "",
                        "Piotr",
                        "",
                        piotrSig,
                        "",
                        "On 27 Jan 2026 at 14:31, Catherine Bell wrote:",
                        "> Dear Piotr,",
                        ">",
                        "> that is fine, please go ahead on 9 February. The insurance has given us a claim number, HF-2291. Could you put it on the invoice?",
                        ">",
                        "> Catherine",
                        ">",
                        "> On 26 Jan 2026 at 11:05, Piotr Nowak wrote:",
                        ">> Hello Catherine,",
                        ">>",
                        ">> here is the quote: 4,360 pounds plus VAT for 46 slates, two rafters, new battens and lead on the ridge. The tarpaulin is included."),
                },
                {
                    sentAt: "2026-02-16T10:02:00Z", from: cat, to: [piotr], attachments: [],
                    text: lines(
                        "On 13 Feb 2026 at 16:20, Piotr Nowak wrote:",
                        "> we finished this afternoon. It took 51 slates in the end, but the price stays as agreed.",
                        "",
                        "Thank you, it looks very good and it stayed dry all weekend. I will pay as soon as the insurance has answered.",
                        "",
                        "Best wishes",
                        "Catherine",
                        "",
                        catSig),
                },
            ],
        },
        {
            id: "thr_5c71", subject: "Your claim HF-2291", labels: ["Insurance"],
            messages: [
                {
                    sentAt: "2026-01-19T10:44:00Z", from: ins, to: [cat], attachments: [],
                    text: lines("Dear Mrs Bell,", "", "we have registered your claim for storm damage to an outbuilding under number HF-2291.", "", "--", "Hereford Farm Mutual, Claims"),
                },
                {
                    sentAt: "2026-02-17T15:12:00Z", from: ins, to: [cat], attachments: [],
                    text: lines("Dear Mrs Bell,", "", "thank you for the invoice for the barn. To complete the file, please also send us your correspondence with the roofer.", "", "--", "Hereford Farm Mutual, Claims"),
                },
            ],
        },
        {
            id: "thr_5a08", subject: "Barn dance in March?", labels: [],
            messages: [
                { sentAt: "2026-01-30T19:20:00Z", from: jo, to: [cat], attachments: [], text: lines("Hi Catherine, will the roof be done in time for the barn dance on 14 March? The band is asking.", "", "Jo") },
                { sentAt: "2026-01-31T08:03:00Z", from: cat, to: [jo], attachments: [], text: lines("Yes, it should be. Tell them to bring a long extension lead!", "", "C", "", "On 30 Jan 2026 at 19:20, Jo Prosser wrote:", "> Hi Catherine, will the roof be done in time for the barn dance on 14 March? The band is asking.") },
            ],
        },
        {
            id: "thr_4e93", subject: "Gutters on the farmhouse", labels: ["Farm"],
            messages: [
                { sentAt: "2025-10-06T09:30:00Z", from: cat, to: [piotr], attachments: [], text: lines("Dear Mr Nowak,", "", "could you clean the gutters on the house again before the leaves are all down?", "", catSig) },
                { sentAt: "2025-10-07T07:48:00Z", from: piotr, to: [cat], attachments: [], text: lines("Hello Mrs Bell,", "", "yes, 4 November in the morning. 95 pounds as last year.", "", piotrSig) },
                { sentAt: "2025-10-07T12:10:00Z", from: cat, to: [piotr], attachments: [], text: lines("Perfect, thank you.", "", catSig) },
            ],
        },
    ];
    threads.forEach(t => t.messages.forEach((m, i) => {
        m.id = "eml_" + t.id.slice(4) + "_" + (i + 1);
        m.threadId = t.id;
        m.cc = [];
        m.subject = (i ? "Re: " : "") + t.subject;
    }));
    const people = t => {
        const seen = [];
        t.messages.forEach(m => [m.from].concat(m.to).forEach(p => { if (seen.indexOf(p) < 0) seen.push(p); }));
        return seen;
    };
    const allText = t => (t.subject + "\n" + people(t).map(p => p.name + " " + p.email).join("\n") + "\n" + t.messages.map(m => m.text).join("\n")).toLowerCase();
    return {
        searchThreads({ query }) {
            const words = query.toLowerCase().split(/\s+/).filter(w => w);
            const last = t => t.messages[t.messages.length - 1].sentAt;
            const found = threads.filter(t => words.every(w => allText(t).indexOf(w) >= 0));
            found.sort((a, b) => (last(a) < last(b) ? 1 : -1));
            return {
                threads: found.slice(0, 20).map(t => ({
                    id: t.id,
                    subject: t.subject,
                    participants: people(t),
                    messageCount: t.messages.length,
                    firstMessageAt: t.messages[0].sentAt,
                    lastMessageAt: last(t),
                    labels: t.labels,
                })),
            };
        },
        getThread({ threadId }) {
            const t = threads.filter(x => x.id === threadId)[0];
            if (!t) throw new Error("Thread not found: " + threadId);
            return { id: t.id, subject: t.subject, messages: t.messages.slice().reverse() };
        },
    };
}
