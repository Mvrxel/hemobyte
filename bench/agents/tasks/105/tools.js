(now) => {
    const chats = [
        {
            id: "chat_brennan",
            name: "Brennan Cousins",
            members: [
                { userId: "u_aoife", displayName: "Aoife" },
                { userId: "u_ciaran", displayName: "Ciarán" },
                { userId: "u_niamh", displayName: "Niamh" },
                { userId: "u_declan", displayName: "Declan" },
                { userId: "u_orla", displayName: "Orla" },
                { userId: "u_sean", displayName: "Seán" }
            ],
            muted: false,
            lastMessageAt: "2026-02-21T18:47:00Z"
        },
        {
            id: "chat_u10",
            name: "U10 Camogie parents",
            members: [
                { userId: "u_aoife", displayName: "Aoife" },
                { userId: "u_brid", displayName: "Bríd (coach)" },
                { userId: "u_mairead", displayName: "Mairéad" }
            ],
            muted: true,
            lastMessageAt: "2026-02-20T17:05:00Z"
        }
    ];

    // sender, time, text, reactions; oldest first
    const brennan = [
        ["u_orla", "2025-12-08T19:14:00Z", "Will we do a big house again next summer? Kerry was class", ["👍", "👍", "❤️"]],
        ["u_sean", "2025-12-08T19:20:00Z", "Count us in, 4 of us now", ["🎉"]],
        ["u_declan", "2025-12-09T08:02:00Z", "This was the one from last year if anyone wants it again https://www.airbnb.ie/rooms/31877204", []],
        ["u_niamh", "2025-12-09T08:40:00Z", "Lovely but only two bathrooms 😬", ["😂", "😂"]],
        ["u_ciaran", "2025-12-09T12:11:00Z", "August bank holiday then?", ["👍", "👍", "👍"]],
        ["u_aoife", "2025-12-09T12:15:00Z", "Suits us. Let's look after Christmas", ["👍"]],
        ["u_sean", "2025-12-24T10:30:00Z", "PHOTO:Santa's been spotted in Mullingar", ["😂", "❤️"]],
        ["u_orla", "2025-12-25T09:05:00Z", "Happy Christmas everyone!! xx", ["❤️", "❤️", "❤️", "❤️"]],
        ["u_niamh", "2025-12-25T09:12:00Z", "Happy Christmas 🎄", ["❤️"]],
        ["u_declan", "2025-12-31T17:44:00Z", "Happy new year when it comes lads", ["🎉", "🎉"]],
        ["u_aoife", "2026-01-03T11:20:00Z", "Right, house for August. There's 13 of us, so five bedrooms at least. Post what you find here", ["👍", "👍"]],
        ["u_niamh", "2026-01-03T13:52:00Z", "On it!", []],
        ["u_niamh", "2026-01-03T14:36:00Z", "https://www.airbnb.ie/rooms/48291733?check_in=2026-07-31&check_out=2026-08-04&adults=9 this one is right on the beach in Dunfanaghy", ["😍"]],
        ["u_sean", "2026-01-03T15:01:00Z", "How much?", []],
        ["u_niamh", "2026-01-03T15:04:00Z", "2,140 for the four nights", ["😮"]],
        ["u_ciaran", "2026-01-04T20:18:00Z", "What about Clare? https://www.booking.com/hotel/ie/fanore-lodge.en-gb.html?aid=304142&group_adults=9", ["👍"]],
        ["u_orla", "2026-01-04T20:25:00Z", "Ooh Fanore. Sleeps how many?", []],
        ["u_ciaran", "2026-01-04T20:27:00Z", "14", ["👍"]],
        ["u_declan", "2026-01-06T18:33:00Z", "Two more from me\nhttps://www.airbnb.ie/rooms/20558147\nhttps://www.airbnb.ie/rooms/915520063371?source_impression_id=p3_1767724", []],
        ["u_sean", "2026-01-06T18:50:00Z", "First one says no kids under 12", ["😢"]],
        ["u_declan", "2026-01-06T18:52:00Z", "Ah. Didn't see that", []],
        ["u_orla", "2026-01-09T09:15:00Z", "Mam's 65th is on the 14th, are we doing a present together?", ["👍"]],
        ["u_aoife", "2026-01-09T09:31:00Z", "Yes, 30 each? Send it to me", ["👍", "👍", "👍"]],
        ["u_sean", "2026-01-09T10:02:00Z", "Sent", []],
        ["u_niamh", "2026-01-09T12:47:00Z", "Sent x", []],
        ["u_ciaran", "2026-01-10T16:20:00Z", "Voucher for this place maybe https://www.theicehouse.ie/spa", ["👍"]],
        ["u_orla", "2026-01-14T19:03:00Z", "PHOTO:The birthday girl", ["❤️", "❤️", "❤️"]],
        ["u_sean", "2026-01-14T19:10:00Z", "PHOTO:", ["❤️"]],
        ["u_aoife", "2026-01-14T21:26:00Z", "She was delighted with it, thanks all", ["❤️"]],
        ["u_orla", "2026-01-17T10:41:00Z", "Back to houses! https://www.airbnb.ie/rooms/44718820, has a hot tub and a games room", ["😍", "👍"]],
        ["u_ciaran", "2026-01-17T10:55:00Z", "Hot tub gets my vote", ["😂"]],
        ["u_sean", "2026-01-18T13:08:00Z", "Found this on Booking, near Westport: https://www.booking.com/hotel/ie/clew-bay-farmhouse.en-gb.html", []],
        ["u_niamh", "2026-01-18T13:30:00Z", "That looks gorgeous Seán", ["👍"]],
        ["u_declan", "2026-01-19T17:59:00Z", "DELETED", []],
        ["u_declan", "2026-01-19T18:01:00Z", "Sorry wrong chat 🙈", ["😂", "😂"]],
        ["u_sean", "2026-01-22T20:12:00Z", "Did ye see this one https://www.airbnb.ie/rooms/48291733?adults=8&children=5&check_in=2026-07-31", []],
        ["u_niamh", "2026-01-22T20:14:00Z", "That's the one I posted 😂", ["😂", "😂", "😂"]],
        ["u_sean", "2026-01-22T20:15:00Z", "Great minds", []],
        ["u_orla", "2026-01-25T11:37:00Z", "Ferry option if we wanted Wales instead https://www.irishferries.com/", ["🤔"]],
        ["u_ciaran", "2026-01-25T11:49:00Z", "Not with my three in the back of a car", ["😂", "😂"]],
        ["u_aoife", "2026-01-29T21:03:00Z", "https://www.airbnb.ie/rooms/7730915?locale=en this is in Kenmare, 6 bedrooms, and they take dogs", ["🐶", "👍"]],
        ["u_declan", "2026-01-29T21:20:00Z", "Bruno approves", ["🐶", "❤️"]],
        ["u_niamh", "2026-02-01T10:10:00Z", "Happy St Brigid's Day! PS the hot tub one is gone for the bank holiday", ["😢", "😢"]],
        ["u_orla", "2026-02-01T10:22:00Z", "Noooo", []],
        ["u_ciaran", "2026-02-04T19:45:00Z", "Bumping this as nobody said anything https://www.booking.com/hotel/ie/fanore-lodge.en-gb.html?label=share-widget", ["😂"]],
        ["u_sean", "2026-02-04T19:58:00Z", "I like it. A bit far from a shop", []],
        ["u_sean", "2026-02-07T12:16:00Z", "Someone at work recommended this https://www.booking.com/hotel/ie/the-old-rectory-killala.en-gb.html?checkin=2026-07-31&checkout=2026-08-04", ["👍"]],
        ["u_orla", "2026-02-08T15:29:00Z", "Match is on RTE2 if anyone is looking for it https://www.rte.ie/player/", ["👍"]],
        ["u_ciaran", "2026-02-08T17:40:00Z", "What a finish!!!", ["🎉", "🎉"]],
        ["u_niamh", "2026-02-12T08:55:00Z", "Conor found this last night: https://www.airbnb.ie/rooms/7730915?check_in=2026-07-31", []],
        ["u_aoife", "2026-02-12T09:01:00Z", "Kenmare again 😄 that's two votes for it", ["👍"]],
        ["u_orla", "2026-02-15T18:22:00Z", "Last one from me, Inchydoney https://www.airbnb.ie/rooms/1048833920157?adults=9&children=4", ["😍", "😍"]],
        ["u_declan", "2026-02-15T18:31:00Z", "The beach there is unreal", []],
        ["u_sean", "2026-02-18T20:05:00Z", "PHOTO:Snow in Mullingar!", ["❄️"]],
        ["u_ciaran", "2026-02-21T18:40:00Z", "We need to book soon or everything will be gone", ["👍", "👍"]],
        ["u_aoife", "2026-02-21T18:47:00Z", "I'll put them all in a table tonight and we vote tomorrow", ["👍", "❤️"]]
    ];
    const camogie = [
        ["u_brid", "2026-02-18T18:00:00Z", "Training is on the astro this Saturday, 10am", ["👍"]],
        ["u_mairead", "2026-02-18T18:22:00Z", "Thanks Bríd", []],
        ["u_brid", "2026-02-20T17:05:00Z", "Please bring gumshields!", ["👍", "👍"]]
    ];

    const toMessages = (prefix, rows) => rows.map((r, i) => {
        const photo = r[2].slice(0, 6) === "PHOTO:";
        const deleted = r[2] === "DELETED";
        return {
            id: prefix + (1001 + i),
            senderId: r[0],
            sentAt: r[1],
            type: deleted ? "deleted" : photo ? "photo" : "text",
            text: deleted ? null : photo ? r[2].slice(6) || null : r[2],
            reactions: r[3]
        };
    }).reverse();
    const messages = { chat_brennan: toMessages("msg_b", brennan), chat_u10: toMessages("msg_c", camogie) };

    return {
        listChats() {
            return { chats: chats };
        },
        listMessages({ chatId, cursor }) {
            const all = messages[chatId];
            if (!all) throw new Error("Chat not found: " + chatId);
            const start = cursor ? Number(cursor.slice(4)) : 0;
            return { messages: all.slice(start, start + 25), nextCursor: start + 25 < all.length ? "cur_" + (start + 25) : null };
        }
    };
}
