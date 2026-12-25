(now) => {
    const me = "claire.ashworth@postbox.example";
    const mail = (id, receivedAt, name, address, subject, lines, extra) => Object.assign({
        id: id,
        from: { name: name, address: address },
        to: me,
        subject: subject,
        receivedAt: receivedAt,
        folder: "inbox",
        unread: false,
        body: lines.join("\n"),
        attachments: [],
    }, extra || {});

    // Newest first.
    const emails = [
        mail("em_7f31", "2026-12-14T17:22:08Z", "Hawthorn Primary School", "office@hawthornprimary.example", "Carol concert on Thursday", [
            "Dear parents and carers,", "",
            "The carol concert starts at 2 pm on Thursday 17 December. Doors open at 1.40 pm. Please bring a torch for the walk back across the field.", "",
            "Kind regards,", "The school office",
        ], { unread: true }),
        mail("em_7f2c", "2026-12-14T12:05:41Z", "Royal Mail", "no-reply@royalmail.example", "Your parcel is out for delivery today", [
            "Hello Claire,", "",
            "Your parcel DT559120384GB from POCKET PUZZLES LTD will be delivered today between 15:10 and 19:10.", "",
            "Not in? Choose a neighbour or a safe place in the app.",
        ], { unread: true }),
        mail("em_7f18", "2026-12-14T09:48:15Z", "Northern Tea Merchants", "orders@northerntea.example", "Good news, your tea is packed", [
            "Hi Claire,", "",
            "We have packed order 40718 (Advent Assam 250 g, Christmas Spice 125 g, 1 x strainer).",
            "Royal Mail Tracked 48: HV 618 340 275 GB", "",
            "It can take a day until the tracking page shows something.", "",
            "Northern Tea Merchants, Unit 6 Canal Wharf, Skipton. VAT reg. GB 291 5530 18",
        ], { unread: true }),
        mail("em_7ef0", "2026-12-13T19:30:02Z", "Tom Ashworth", "tom.ashworth@postbox.example", "Mum's present", [
            "Did you order the slippers or was that my job? She is a size 5.", "", "T x",
        ]),
        mail("em_7ed4", "2026-12-13T08:12:55Z", "Kettle Yard Books", "hello@kettleyardbooks.example", "How did we do?", [
            "Dear Claire,", "",
            "Part of your order KYB-20933 should be with you by now (parcel QM771204965GB). We would love to hear what you think.", "",
            "Leave a review and you could win a £25 book token.",
        ]),
        mail("em_7eb9", "2026-12-12T16:44:20Z", "Royal Mail", "no-reply@royalmail.example", "Your parcel has been delivered", [
            "Hello Claire,", "",
            "We have delivered your parcel QM771204965GB from KETTLE YARD BOOKS. It was handed to: ASHWORTH.",
        ]),
        mail("em_7eb1", "2026-12-12T11:02:37Z", "Clayworks by Hannah", "hannah@clayworks.example", "Your mugs are on their way!", [
            "Hi Claire!", "",
            "Two speckled mugs and the little butter dish went to the post office this morning, wrapped in far too much paper.",
            "Here is the number from the receipt: FB 0941 6628 3GB", "",
            "Thank you for buying from a tiny studio,", "Hannah",
        ]),
        mail("em_7e9a", "2026-12-11T18:20:00Z", "Toybarn", "service@toybarn.example", "Your order has left our warehouse", [
            "Order 8800412765", "",
            "1 x Marble run, large", "1 x Glow in the dark stars", "",
            "Your parcel comes with DPD. Parcel number: 1550 4821 9937 04",
            "DPD will send you a one hour slot on the morning of the delivery.",
        ]),
        mail("em_7e83", "2026-12-11T14:09:26Z", "Pocket Puzzles", "team@pocketpuzzles.example", "Dispatched: order PP-5561", [
            "Hello Claire,", "",
            "PP-5561 is on its way.", "",
            "Service: Royal Mail Tracked 24",
            "Tracking number: DT559120384GB",
            "Follow it here: https://www.royalmail.example/track/DT559120384GB",
        ]),
        mail("em_7e70", "2026-12-11T07:30:00Z", "Loch Wool Co.", "shop@lochwool.example", "Last orders for Christmas: Tuesday, noon", [
            "Order by noon on Tuesday 15 December and we will do our best to get it to you in time.", "",
            "Unsubscribe at the bottom of any page on our site.",
        ], { folder: "archive" }),
        mail("em_7e52", "2026-12-10T15:51:43Z", "Kettle Yard Books", "hello@kettleyardbooks.example", "Your order KYB-20933 is on its way in 2 parcels", [
            "Dear Claire,", "",
            "One of your books came from our other shop, so we are sending two parcels:", "",
            "1) The Christmas Pine; Stick Man (board book)", "   Royal Mail QM 771 204 965 GB", "",
            "2) The Atlas of Hidden Railways", "   Royal Mail QM 771 204 979 GB", "",
            "Happy reading!",
        ]),
        mail("em_7e41", "2026-12-10T10:17:09Z", "Royal Mail", "no-reply@royalmail.example", "We have your parcel", [
            "Hello Claire,", "",
            "We have received your parcel KX482915637GB from BRAMBLE AND FOX and expect to deliver it on Tuesday 15 December.",
        ]),
        mail("em_7e36", "2026-12-09T20:14:31Z", "Bramble & Fox", "orders@brambleandfox.example", "Your order is on its way", [
            "Hi Claire,", "",
            "Order #114902 has been dispatched.", "",
            "1 x Child's apron, foxes", "1 x Beeswax candles, set of 4", "",
            "Your tracking number is KX 482 915 637 GB.",
            "Track it: https://www.royalmail.example/track/KX482915637GB", "",
            "Bramble & Fox Ltd, Ludlow. VAT GB 482 9156 37",
        ]),
        mail("em_7e20", "2026-12-09T13:03:18Z", "Loch Wool Co.", "shop@lochwool.example", "We've posted your order", [
            "Hello Claire,", "",
            "Your lambswool slippers (size 5, heather) were posted today.",
            "Royal Mail Tracked 48, number WK 3390 1724 5GB.", "",
            "All the best from Inverness",
        ]),
        mail("em_7e0b", "2026-12-08T21:40:12Z", "Priory Dental", "reminders@priorydental.example", "Appointment reminder", [
            "Check-up for Oscar Ashworth on Monday 4 January at 9.10 am. Reply C to cancel.",
        ]),
        mail("em_7dfa", "2026-12-08T15:26:50Z", "Royal Mail", "no-reply@royalmail.example", "Your parcel has been delivered", [
            "Hello Claire,", "",
            "We have delivered your parcel JN204518833GB from THE WOODEN TRAIN CO. We left it in: PORCH.",
        ]),
        mail("em_7de8", "2026-12-08T11:11:11Z", "Muddy Paws Pet Supplies", "hello@muddypaws.example", "Woof! Order MP3307 is coming", [
            "Hi Claire,", "",
            "Biscuit's Christmas stocking and the 2 kg salmon kibble are with Royal Mail.",
            "Tracking: LR 8820 5516 7GB",
        ]),
        mail("em_7dc7", "2026-12-07T17:58:03Z", "The Paper Elephant", "post@paperelephant.example", "Order 2261: shipped", [
            "Thank you for your order!", "",
            "30 x recycled wrapping paper, 1 x gift tags", "",
            "Sent with Royal Mail, ZP 265 087 413 GB.",
        ]),
        mail("em_7db5", "2026-12-07T09:00:00Z", "Garden Street Surgery", "noreply@gardenstreet.example", "Flu vaccination for children", [
            "Children aged 2 and 3 can have the nasal spray vaccine on Saturday 19 December, 9 am to 12 noon. No appointment needed.",
        ]),
        mail("em_7d9e", "2026-12-06T18:33:27Z", "Marlow & Daughters", "care@marlowdaughters.example", "Your parcel is with Evri", [
            "Hello Claire,", "",
            "Order MD-77120 (1 x pyjamas age 6, 1 x pyjamas age 3) was collected by Evri today.",
            "Tracking: H01HYA0048213377",
        ]),
        mail("em_7d88", "2026-12-05T12:45:00Z", "Tom Ashworth", "tom.ashworth@postbox.example", "Re: Boxing Day", [
            "Lunch at my sister's at 1, we bring the pudding and cheese.",
        ]),
        mail("em_7d6f", "2026-12-04T16:21:36Z", "The Wooden Train Company", "workshop@woodentrains.example", "Your train has left the station", [
            "Dear Claire Ashworth,", "",
            "Order 6093: 1 x Starter set oak, 1 x Level crossing.", "",
            "It travels with Royal Mail under the number JN204518833GB.", "",
            "Choo choo,", "Pete and Lin",
        ]),
        mail("em_7d51", "2026-12-03T08:05:44Z", "Riverside Energy", "bills@riversideenergy.example", "Your December bill is ready", [
            "Your bill for November is £148.22. We will take it from your account on 17 December.",
        ], { attachments: [{ fileName: "bill-2026-12.pdf", sizeBytes: 88412 }] }),
        mail("em_7d3a", "2026-12-02T19:52:19Z", "The Wooden Train Company", "workshop@woodentrains.example", "Thank you for your order 6093", [
            "We are packing your train and will write again as soon as it is posted. This usually takes two working days.",
        ]),
        mail("em_7d22", "2026-12-01T10:36:58Z", "Bramble & Fox", "orders@brambleandfox.example", "Order confirmation #114902", [
            "Thank you, Claire! We have your order #114902 and will let you know when it is dispatched.", "",
            "Total: £41.50 including £3.95 postage",
        ]),
        mail("em_7cf4", "2026-11-28T14:29:07Z", "Royal Mail", "no-reply@royalmail.example", "Your parcel has been delivered", [
            "Hello Claire,", "", "We have delivered your parcel BT730662918GB from HOLLIS SEEDS. We left it with: NEIGHBOUR AT 14.",
        ]),
        mail("em_7ce9", "2026-11-26T09:15:33Z", "Hollis Seeds & Bulbs", "orders@hollisseeds.example", "Your bulbs are in the post", [
            "50 mixed tulips and 25 alliums, sent with Royal Mail, BT 730 662 918 GB. Plant them before the ground freezes!",
        ]),
    ];

    const parcel = (status, at, description, place, expectedOn) => ({
        status: status,
        lastEvent: at ? { at: at, description: description, place: place } : null,
        expectedOn: expectedOn,
    });
    const parcels = {
        KX482915637GB: parcel("in_transit", "2026-12-14T03:12:00Z", "Item received at sorting centre", "Princess Royal DC", "2026-12-15"),
        JN204518833GB: parcel("delivered", "2026-12-08T15:21:00Z", "Delivered to porch", "Otley DO", null),
        QM771204965GB: parcel("delivered", "2026-12-12T16:40:00Z", "Delivered", "Otley DO", null),
        QM771204979GB: parcel("in_transit", "2026-12-12T22:47:00Z", "Item received at sorting centre", "Royal Mail North West Hub", "2026-12-16"),
        WK339017245GB: parcel("in_transit", "2026-12-11T19:05:00Z", "Item dispatched to delivery office", "Inverness MC", "2026-12-15"),
        DT559120384GB: parcel("out_for_delivery", "2026-12-14T09:31:00Z", "Out for delivery", "Otley DO", "2026-12-14"),
        HV618340275GB: parcel("expected", null, null, null, null),
        FB094166283GB: parcel("in_transit", "2026-12-12T17:30:00Z", "Accepted at Post Office", "Hebden Bridge", "2026-12-16"),
        LR882055167GB: parcel("delivered", "2026-12-10T13:02:00Z", "Delivered", "Otley DO", null),
        ZP265087413GB: parcel("delivered", "2026-12-11T10:55:00Z", "Delivered to letterbox", "Otley DO", null),
        BT730662918GB: parcel("delivered", "2026-11-28T14:25:00Z", "Left with neighbour", "Otley DO", null),
    };

    const summary = e => ({
        id: e.id, from: e.from, subject: e.subject, receivedAt: e.receivedAt,
        snippet: e.body.split("\n").join(" ").slice(0, 80), folder: e.folder, unread: e.unread,
    });

    return {
        searchEmails({ text, from, after, before, page = 1 }) {
            const has = (value, part) => value.toLowerCase().indexOf(part.toLowerCase()) >= 0;
            const found = emails.filter(e => {
                const day = e.receivedAt.slice(0, 10);
                return (!text || has(e.subject + "\n" + e.body, text))
                    && (!from || has(e.from.name + " " + e.from.address, from))
                    && (!after || day >= after)
                    && (!before || day <= before);
            });
            return { emails: found.slice((page - 1) * 15, page * 15).map(summary), nextPage: page * 15 < found.length ? page + 1 : null };
        },
        getEmail({ id }) {
            const email = emails.filter(e => e.id === id)[0];
            if (!email) throw new Error("No email with id " + id);
            return Object.assign(summary(email), { to: email.to, body: email.body, attachments: email.attachments });
        },
        trackParcel({ trackingNumber }) {
            if (!Object.prototype.hasOwnProperty.call(parcels, trackingNumber)) throw new Error("Royal Mail does not recognise the number " + trackingNumber);
            return Object.assign({ trackingNumber: trackingNumber }, parcels[trackingNumber]);
        },
    };
}
