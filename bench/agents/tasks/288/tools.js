(now) => {
    const quote = (day, order) => "\n\n> On " + day + " February 2026 Order Desk wrote:\n> Dear customer,\n> we cannot invoice order " + order
        + " without your purchase order number. Please reply to this message with the number.\n> Kind regards, Order Desk, Pennine Lab Supplies, 0113 496 0320";
    const messages = [
        {
            id: "m-90211", receivedAt: "2026-02-10T09:14:00Z", from: { name: "Fiona Garrity", email: "f.garrity@calderdale-college.example" }, customerName: "Calderdale College",
            subject: "Re: Purchase order number needed for order SO-88213", hasAttachments: false,
            body: "Morning,\n\nit's 4500731188.\n\nThanks\nFiona" + quote(10, "SO-88213"),
        },
        {
            id: "m-90214", receivedAt: "2026-02-10T09:31:00Z", from: { name: "Procurement Helpdesk", email: "procurement@northmoor.example" }, customerName: "Northmoor Council",
            subject: "RE: Purchase order number needed for order SO-88190", hasAttachments: false,
            body: "Hello,\nPlease quote PO 4500 729 046 on the invoice and send it to our accounts payable team, not to the school.\nRegards\nProcurement Helpdesk\nTel 01632 960 118" + quote(10, "SO-88190"),
        },
        {
            id: "m-90215", receivedAt: "2026-02-10T09:32:00Z", from: { name: "Dr Alan Whitby", email: "alan.whitby@wexcombe-uni.example" }, customerName: "University of Wexcombe",
            subject: "Automatic reply: Purchase order number needed for order SO-88227", hasAttachments: false,
            body: "I am away until Monday 16 February with no access to email. For urgent matters please call the department office on 01632 960 771.",
        },
        {
            id: "m-90220", receivedAt: "2026-02-10T10:05:00Z", from: { name: "Leanne Potts", email: "leanne.potts@rosewood-trust.example" }, customerName: "Rosewood Academy Trust",
            subject: "Re: Purchase order number needed for order SO-88201", hasAttachments: true,
            body: "Hi, PO attached. Number is 45-0072-8815, total £1,284.60.\nLeanne" + quote(10, "SO-88201"),
        },
        {
            id: "m-90226", receivedAt: "2026-02-10T11:48:00Z", from: { name: "Marcus Bell", email: "marcus@bellbrewing.example" }, customerName: "Bell & Sons Brewing",
            subject: "Re: Purchase order number needed for order SO-88231", hasAttachments: false,
            body: "We're a family business, we don't use purchase order numbers. Just put my name on it.\n\nMarcus Bell\n07700 900 316" + quote(10, "SO-88231"),
        },
        {
            id: "m-90233", receivedAt: "2026-02-10T13:20:00Z", from: { name: "Samina Akhtar", email: "samina.akhtar@airevalley-nhs.example" }, customerName: "Aire Valley Hospitals",
            subject: "Re: Purchase order number needed for order SO-88176", hasAttachments: false,
            body: "Dear Order Desk,\n\nthe PO number for your order SO-88176 of 27 January is 4500730952 (cost centre 71204).\n\nBest wishes\nSamina Akhtar\nSupplies Department" + quote(10, "SO-88176"),
        },
        {
            id: "m-90241", receivedAt: "2026-02-10T15:57:00Z", from: { name: "Owen Tranter", email: "o.tranter@pennineanalytics.example" }, customerName: "Pennine Analytics",
            subject: "Re: Purchase order number needed for order SO-88219", hasAttachments: false,
            body: "PO is 4500731340\n\nSent from my phone" + quote(10, "SO-88219"),
        },
        {
            id: "m-90258", receivedAt: "2026-02-11T08:22:00Z", from: { name: "Grace Oduya", email: "grace.oduya@harlowmoor-water.example" }, customerName: "Harlow Moor Water",
            subject: "Re: Purchase order number needed for order SO-88208", hasAttachments: false,
            body: "Hello,\n\nI have asked our buyer for the number and will come back to you this week. The requisition is 20018846.\n\nGrace" + quote(10, "SO-88208"),
        },
        {
            id: "m-90262", receivedAt: "2026-02-11T09:03:00Z", from: { name: "Owen Tranter", email: "o.tranter@pennineanalytics.example" }, customerName: "Pennine Analytics",
            subject: "Re: Purchase order number needed for order SO-88219", hasAttachments: false,
            body: "Sorry, I gave you the wrong one yesterday, that was for the fridge. The right number for this order is 4500731362.\n\nOwen" + "\n\n> On 10 February 2026 Owen Tranter wrote:\n> PO is 4500731340\n> Sent from my phone",
        },
        {
            id: "m-90270", receivedAt: "2026-02-11T14:36:00Z", from: { name: "Accounts", email: "accounts@skipleyvets.example" }, customerName: "Skipley Veterinary Centre",
            subject: "FW: Purchase order number needed for order SO-88222", hasAttachments: false,
            body: "Hi there, forwarded to me by reception. Our PO: 4500 0918 27.\n\nMany thanks\nJo, Accounts\n01632 960 233" + quote(10, "SO-88222"),
        },
        {
            id: "m-90288", receivedAt: "2026-02-12T10:11:00Z", from: { name: "Fiona Garrity", email: "f.garrity@calderdale-college.example" }, customerName: "Calderdale College",
            subject: "Re: Purchase order number needed for order SO-88213", hasAttachments: false,
            body: "Hi again, do you know yet when the balances will be delivered? The technician would like to clear the bench.\n\nFiona",
        },
        {
            id: "m-90301", receivedAt: "2026-02-13T16:42:00Z", from: { name: "Ivan Petrov", email: "ivan.petrov@tadleyglass.example" }, customerName: "Tadley Glass",
            subject: "Re: Purchase order number needed for order SO-88235", hasAttachments: false,
            body: "Purchase order no. 45 0073 1477, please deliver to gate 3 before noon.\n\nI. Petrov" + quote(13, "SO-88235"),
        },
        {
            id: "m-90315", receivedAt: "2026-02-16T08:50:00Z", from: { name: "Dr Alan Whitby", email: "alan.whitby@wexcombe-uni.example" }, customerName: "University of Wexcombe",
            subject: "Re: Purchase order number needed for order SO-88227", hasAttachments: false,
            body: "Back in the office now. Finance tells me it is PO4500731505.\n\nAlan Whitby\nSchool of Chemistry" + quote(10, "SO-88227"),
        },
        {
            id: "m-90322", receivedAt: "2026-02-16T12:07:00Z", from: { name: "Beth Langan", email: "beth.langan@wharfside-dairy.example" }, customerName: "Wharfside Dairy",
            subject: "Question about order SO-88240", hasAttachments: false,
            body: "Could you add two boxes of pipette tips to this order? Our PO 4500731533 stays the same.\n\nBeth",
        },
    ];
    const mailboxes = { orders: messages, invoices: [], info: [] };
    return {
        searchMessages({ mailbox, subjectContains }) {
            if (!mailboxes[mailbox]) throw new Error("Unknown mailbox: " + mailbox);
            const wanted = String(subjectContains).toLowerCase().trim();
            return {
                messages: mailboxes[mailbox]
                    .filter(m => m.subject.toLowerCase().includes(wanted))
                    .map(m => ({ ...m, from: { ...m.from } })),
            };
        },
    };
}
