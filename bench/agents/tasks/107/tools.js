(now) => {
    const quoted = [
        "",
        "",
        "On Fri, 13 Nov 2026 at 09:30, Halden Home <recall@haldenhome.example> wrote:",
        "> Dear customer,",
        "> please stop using your Varma kettle. The handle can come loose when the kettle is full.",
        "> Reply to this mail with your postcode and the serial number from the label under the base.",
        "> It looks like this: VK-204-000000. We will send you a new kettle free of charge.",
        "> Halden Home Ltd, 8 Foundry Court, Leeds LS11 5QT",
    ].join("\n");

    // newest first
    const rows = [
        ["recall", "Lynne Pascoe", "lynne.pascoe@mail.example", "Re: Important: your Varma kettle", "2026-11-15T21:12:00Z", 0,
            "Hello,\nkettle serial VK-204-126413, postcode LE2 7PL.\nThank you, Lynne Pascoe"],
        ["recall", "Dev Chaudhry", "dev.chaudhry@post.example", "Re: Important: your Varma kettle", "2026-11-15T18:40:00Z", 1,
            "Hi there, the label says VK - 204 - 133671 (photo attached). I'm in Peckham, SE15 4NX. Can the new one be white again?\n\nDev"],
        ["recall", "Morag Sinclair", "morag@sinclairs.example", "Varma kettle recall", "2026-11-15T16:05:00Z", 0,
            "Good afternoon,\n\nMy kettle is VK-204-130046. Please send the replacement to:\n\nMorag Sinclair\nFlat 2/1, 48 Hyndland Street\nGlasgow G12 8QQ\n\nRegards\nMorag Sinclair"],
        ["support", "Paul Fenner", "p.fenner@mail.example", "Toaster lever stuck", "2026-11-15T14:51:00Z", 0,
            "The lever on my toaster does not stay down any more. Bought in June, TS-110-203311. Paul Fenner, YO10 3DD"],
        ["recall", null, "j.okonjo77@mail.example", "Re: Important: your Varma kettle", "2026-11-15T12:33:00Z", 0,
            "s/n VK-206-047850\npostcode ox44ls\n\nsent from my phone" + quoted],
        ["recall", "Barbara Tilley", "barbara.tilley@mail.example", "Is this mail real?", "2026-11-15T10:18:00Z", 0,
            "Dear Sirs,\nI got a mail that says my kettle is dangerous. Is this really from you or is it a scam? I bought it in March, order 7730-118204, and it works perfectly well. I do not want to send any details before I know.\nMrs B. Tilley"],
        ["recall", "Gareth Vaughan", "gareth.vaughan@post.example", "Re: Important: your Varma kettle", "2026-11-14T22:47:00Z", 0,
            "VK204-122087, BN2 1JE. Cheers"],
        ["recall", "Rosalind Achebe", "r.achebe@mail.example", "Re: Important: your Varma kettle", "2026-11-14T19:26:00Z", 0,
            "Hi, the serial no. is VK-204-135518. Do I have to send the old kettle back, and who pays for that?\n\nBest wishes\nRosalind" + quoted],
        ["spare_parts", "Tom Beddoes", "tom.beddoes@mail.example", "Lid for VK-204", "2026-11-14T17:02:00Z", 0,
            "Do you sell a lid for the VK-204? Mine is cracked. Tom, SY1 2HG"],
        ["recall", "Fiona and Greig Laidlaw", "laidlaws@home.example", "Two kettles", "2026-11-14T15:39:00Z", 2,
            "Hello, we have two of them, one at home and one in the garden room: VK-204-129960 and VK-206-041277. Please send both to EH9 1LN.\nFiona Laidlaw"],
        ["recall", "Huw Prosser", "huw.prosser@mail.example", "Re: Important: your Varma kettle", "2026-11-14T13:14:00Z", 0,
            "Hi,\nthe number is VK 206 044318, postcode CF10 3NB. You can call me on 07700 900482 if you need anything else.\nHuw" + quoted],
        ["recall", "Sheila Norcross", "sheila.norcross@mail.example", "Kettle label", "2026-11-14T11:50:00Z", 1,
            "Hello, I have the VK-204, bought two years ago, but the label under the base has worn off and I can't read the number. Will the receipt do instead? My postcode is NE3 4RS.\nSheila Norcross"],
        ["recall", "Adnan Yusuf", "adnan.yusuf@post.example", "Re: Important: your Varma kettle", "2026-11-14T09:21:00Z", 0,
            "vk204127745\nm14 5tq\nthanks" + quoted],
        ["recall", "Martin Hollis", "m.hollis@mail.example", "Re: Important: your Varma kettle", "2026-11-14T08:02:00Z", 0,
            "Dear Halden team,\n\nSerial number: VK-204-131902\nPostcode: BS8 1TH\n\nKind regards\nMartin Hollis"],
        ["recall", "Eleanor Whitby", "eleanor.whitby@mail.example", "Re: Important: your Varma kettle", "2026-11-13T15:48:00Z", 0,
            "Hello, VK-204-119283, and my postcode is NR2 3AF. Eleanor Whitby"],
        ["recall", "Kofi Danso", "kofi.danso@post.example", "Re: Important: your Varma kettle", "2026-11-13T11:20:00Z", 0,
            "Hi, serial VK-206-040915, postcode B13 9SE. That was quick to find! Kofi"],
    ];
    const messages = rows.map(([inbox, name, email, subject, receivedAt, attachmentCount, bodyText], i) => ({
        inbox,
        summary: { id: "msg_" + (58214 - i * 3), from: { name, email }, subject, receivedAt, isRead: receivedAt < "2026-11-14", attachmentCount },
        bodyText,
    }));

    return {
        listMessages({ inbox, after, before, pageToken }) {
            const found = messages.filter(m => m.inbox === inbox && (!after || m.summary.receivedAt >= after) && (!before || m.summary.receivedAt < before));
            const start = pageToken ? Number(pageToken.slice(2)) : 0;
            return {
                messages: found.slice(start, start + 10).map(m => m.summary),
                nextPageToken: start + 10 < found.length ? "p_" + (start + 10) : null,
            };
        },
        getMessage({ id }) {
            const message = messages.find(m => m.summary.id === id);
            if (!message) throw new Error("Message not found: " + id);
            return { ...message.summary, to: message.inbox.split("_").join(".") + "@haldenhome.example", bodyText: message.bodyText };
        },
    };
}
