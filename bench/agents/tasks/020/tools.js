(now) => {
    const messages = [
        {
            id: "msg-88120", mailbox: "returns", from: { name: "Graham Pell", address: "g.pell@fernmail.example" },
            subject: "Collection of wardrobe", receivedAt: "2026-10-16T09:12:40Z", read: true, attachments: [],
            body: "Hello,\n\nwhen will the wardrobe from NB-20415508 be collected? I was told Thursday.\n\nGraham Pell",
        },
        {
            id: "msg-88131", mailbox: "orders", from: { name: "Lucy Tran", address: "lucy.tran@postbox.example" },
            subject: "Change of delivery address", receivedAt: "2026-10-16T13:30:02Z", read: true, attachments: [],
            body: "Hi, could you deliver NB-20419660 to my work address instead? 14 Castle Gate, Nottingham.\nThanks, Lucy",
        },
        {
            id: "msg-88147", mailbox: "returns", from: { name: "Peter Osei", address: "peter.osei@fernmail.example" },
            subject: "Wrong colour", receivedAt: "2026-10-18T17:55:21Z", read: false, attachments: [{ fileName: "IMG_2231.jpg", sizeKb: 2210 }],
            body: "Good evening, I ordered the armchair in green and got a grey one. Order nb 20418402. Please swap it.\n\nPeter Osei",
        },
        {
            id: "msg-88153", mailbox: "returns", from: { name: "Helen Marsh", address: "helen.marsh@postbox.example" },
            subject: "Return of bookcase", receivedAt: "2026-10-19T06:58:12Z", read: true, attachments: [],
            body: "Good morning,\n\nI would like to return the bookcase from order NB-20418834. It is too deep for the alcove. It is still in the box.\n\nKind regards\nHelen Marsh",
        },
        {
            id: "msg-88154", mailbox: "returns", from: { name: "Dan W", address: "danw84@quickmail.example" },
            subject: "order nb20419102", receivedAt: "2026-10-19T07:21:45Z", read: true, attachments: [{ fileName: "table.jpg", sizeKb: 1804 }],
            body: "hi, table legs dont fit the top, holes are in the wrong place. see photo. want to send it back\n\ndan",
        },
        {
            id: "msg-88156", mailbox: "returns", from: { name: "Farida Siddiqui", address: "farida.siddiqui@fernmail.example" },
            subject: "Broken lamp", receivedAt: "2026-10-19T07:44:09Z", read: true, attachments: [],
            body: "Hello, the floor lamp arrived with a broken shade. My order number is NB 2041 7765. You can reach me on 07700 900418 after 4 pm.\n\nFarida Siddiqui",
        },
        {
            id: "msg-88157", mailbox: "complaints", from: { name: "Roger Whitlock", address: "r.whitlock@postbox.example" },
            subject: "Third missed delivery", receivedAt: "2026-10-19T07:59:30Z", read: false, attachments: [],
            body: "I have now taken three days off work for NB-20417344 and nobody has come. I expect a call from a manager today.\n\nR. Whitlock",
        },
        {
            id: "msg-88159", mailbox: "returns", from: { name: "Anne Kowalczyk", address: "anne.kowalczyk@quickmail.example" },
            subject: "Rug - how do I send it back?", receivedAt: "2026-10-19T08:15:33Z", read: true, attachments: [],
            body: "Hi there,\n\nI bought a rug from you about three weeks ago and the colour is nothing like the picture. How do I send it back? I can't find the order number, my husband ordered it.\n\nAnne",
        },
        {
            id: "msg-88160", mailbox: "returns", from: { name: "Thomas Birkett", address: "tbirkett@fernmail.example" },
            subject: "Two returns", receivedAt: "2026-10-19T08:37:18Z", read: false, attachments: [],
            body: "Dear team,\n\nI have two returns, please collect them together if you can:\n- the desk chair from NB-20418011\n- the footstool from nb 20418650\n\nBoth are packed and ready in the hall.\n\nThomas Birkett\n22 Mapperley Rise",
        },
        {
            id: "msg-88163", mailbox: "returns", from: { name: null, address: "office@stannesprimary.example" },
            subject: "Coat rack for the entrance hall", receivedAt: "2026-10-19T09:02:51Z", read: false, attachments: [],
            body: "Good morning, the coat rack from order NB.2041.9333 is 20 cm longer than your website says and does not fit. Please let us know how we can return it.\n\nSchool office, St Anne's Primary",
        },
        {
            id: "msg-88165", mailbox: "returns", from: { name: "Moira Jennings", address: "moira.jennings@postbox.example" },
            subject: "Re: Your return NB-20417020", receivedAt: "2026-10-19T09:30:27Z", read: false, attachments: [],
            body: "Yes, Wednesday morning is fine for the collection.\n\nMoira\n\n> Dear Mrs Jennings,\n> we have registered your return NB-20417020. Would Wednesday 21 October between 8 and 12 suit you?\n> Your customer service team",
        },
        {
            id: "msg-88168", mailbox: "orders", from: { name: "Colin Bray", address: "colin.bray@quickmail.example" },
            subject: "Invoice please", receivedAt: "2026-10-19T09:41:00Z", read: false, attachments: [],
            body: "Please send me the invoice for NB-20418890 as a PDF. Thank you.",
        },
        {
            id: "msg-88170", mailbox: "returns", from: { name: "Sanjay Mehta", address: "sanjay.mehta@fernmail.example" },
            subject: "Mirror is on its way back", receivedAt: "2026-10-19T10:11:58Z", read: false, attachments: [{ fileName: "receipt.pdf", sizeKb: 96 }],
            body: "Hello,\n\nI handed in the mirror at the parcel shop this morning, tracking number JD00 0221 9044 7188. It belongs to order nb-2041-8207. When will I get my money back?\n\nBest wishes\nSanjay Mehta",
        },
        {
            id: "msg-88171", mailbox: "returns", from: { name: "Procurement Team", address: "procurement@ashdowncollege.example" },
            subject: "Faulty office chairs, our PO 4500077812", receivedAt: "2026-10-19T10:48:36Z", read: false, attachments: [{ fileName: "chairs.pdf", sizeKb: 540 }],
            body: "Dear Sir or Madam,\n\nfour of the twelve chairs delivered under your order NB20419417 (our purchase order 4500077812) have a faulty gas lift. We would like to return these four and receive replacements.\n\nAshdown College, Procurement",
        },
        {
            id: "msg-88174", mailbox: "returns", from: { name: "Becky Lowe", address: "becky.lowe@quickmail.example" },
            subject: "keeping the sofa bed after all!", receivedAt: "2026-10-19T11:26:14Z", read: false, attachments: [],
            body: "Hiya, please cancel my return, we've decided to keep the sofa bed :) Order is NB - 20416598. Sorry for the hassle!\n\nBecky x",
        },
        {
            id: "msg-88176", mailbox: "returns", from: { name: "Farida Siddiqui", address: "farida.siddiqui@fernmail.example" },
            subject: "Photos of the lamp", receivedAt: "2026-10-19T12:19:40Z", read: false, attachments: [{ fileName: "lamp1.jpg", sizeKb: 1650 }, { fileName: "lamp2.jpg", sizeKb: 1712 }],
            body: "Sorry, I forgot to attach the photos this morning. Here they are.\n\nFarida Siddiqui",
        },
        {
            id: "msg-88179", mailbox: "returns", from: { name: "Walter Quigley", address: "w.quigley@postbox.example" },
            subject: "Bedside tables", receivedAt: "2026-10-19T13:40:05Z", read: false, attachments: [],
            body: "Dear Customer Service,\n\none of the two bedside tables has a deep scratch across the top. Your reference is NB. 2041 9256, delivered last Friday. May I return just the one?\n\nYours faithfully\nWalter Quigley",
        },
    ];
    return {
        listMessages({ mailbox, receivedFrom, receivedTo, unreadOnly }) {
            if (!["orders", "returns", "complaints"].includes(mailbox)) throw new Error("Unknown mailbox: " + mailbox);
            return {
                messages: messages.filter(m => m.mailbox === mailbox
                    && (!receivedFrom || m.receivedAt >= receivedFrom)
                    && (!receivedTo || m.receivedAt < receivedTo)
                    && (!unreadOnly || !m.read)),
            };
        },
    };
}
