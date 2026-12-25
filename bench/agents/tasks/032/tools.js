(now) => {
    // number, subject, status, name, membership number, assignee, created, waiting since, messages, tags
    const rows = [
        [2291, "Is the bar open on Saturday?", "active", "Tessa Holroyd", "M-0733", null, "2026-04-09T07:12:00Z", "2026-04-09T07:12:00Z", 1, []],
        [2290, "Change of bank details", "active", "Philip Anstey", "M-0218", "Joan", "2026-04-08T16:40:00Z", "2026-04-08T16:40:00Z", 1, ["membership"]],
        [2289, "Mast crane booking", "active", "Neil Cobham", "M-0561", null, "2026-04-08T09:05:00Z", "2026-04-08T09:05:00Z", 1, ["boatyard"]],
        [2288, "Visitor berth in June", "pending", "Annelies de Wit", null, "Joan", "2026-04-07T14:22:00Z", null, 2, ["moorings"]],
        [2287, "Winter storage invoice", "active", "Harriet Moss", "M-0149", "Joan", "2026-04-07T10:51:00Z", "2026-04-07T10:51:00Z", 1, ["invoice"]],
        [2286, "Tide tables", "closed", "Bill Oakley", "M-0027", "Trevor", "2026-04-07T08:33:00Z", null, 3, []],
        [2285, "Wifi in the clubhouse", "active", "Yusuf Demir", "M-0802", null, "2026-04-06T23:18:00Z", "2026-04-06T23:18:00Z", 1, []],
        [2284, "Junior sailing week", "active", "Olive Brennan", "M-0644", null, "2026-04-06T11:09:00Z", "2026-04-06T11:09:00Z", 1, ["training"]],
        [2283, "You have been selected for a sail loft offer", "spam", "Prize Desk", null, null, "2026-04-05T03:44:00Z", "2026-04-05T03:44:00Z", 1, []],
        [2282, "Slipway closed on Sunday?", "active", "Graham Tilley", "M-0390", null, "2026-04-04T09:27:00Z", "2026-04-04T09:27:00Z", 1, ["boatyard"]],
        [2281, "Lunch for 12 on 25 April", "pending", "Sylvia Marchant", "M-0112", "Trevor", "2026-04-03T13:15:00Z", null, 2, ["events"]],
        [2280, "Refund for the cancelled powerboat course", "active", "Ruth Ellacott", "M-0477", "Joan", "2026-04-02T15:36:00Z", "2026-04-02T15:36:00Z", 1, ["training", "invoice"]],
        [2279, "Safety boat rota", "closed", "Martin Speight", "M-0305", "Trevor", "2026-04-02T12:01:00Z", null, 4, []],
        [2278, "Lost buoyancy aid", "active", "Dev Chatterjee", "M-0689", null, "2026-04-02T08:48:00Z", "2026-04-02T08:48:00Z", 1, []],
        [2277, "Family membership for three", "active", "Moira Sandford", null, "Joan", "2026-04-01T13:20:00Z", "2026-04-01T13:20:00Z", 1, ["membership"]],
        [2276, "Racing entry for the spring series", "active", "Alastair Keane", "M-0256", "Trevor", "2026-03-31T23:35:00Z", "2026-03-31T23:35:00Z", 1, ["racing"]],
        [2275, "Gate code does not work", "closed", "Priscilla Yeo", "M-0581", "Joan", "2026-03-31T17:42:00Z", null, 2, []],
        [2274, "Key fob for the dinghy park", "active", "Bethan Pugh", "M-0718", null, "2026-03-31T10:14:00Z", "2026-03-31T10:14:00Z", 1, ["boatyard"]],
        [2273, "Hire of the function room", "active", "Owen Radcliffe", null, "Trevor", "2026-03-30T09:50:00Z", "2026-04-08T18:27:00Z", 3, ["events"]],
        [2272, "Outboard motor for sale, notice board", "closed", "Keith Lomas", "M-0094", "Joan", "2026-03-29T16:08:00Z", null, 2, []],
        [2271, "Mooring fee charged twice", "active", "Colin Farthing", "M-0163", "Joan", "2026-03-27T15:10:00Z", "2026-03-27T15:10:00Z", 1, ["invoice", "moorings"]],
        [2270, "Day skipper theory course", "pending", "Imogen Vance", "M-0775", "Trevor", "2026-03-27T11:26:00Z", null, 4, ["training"]],
        [2269, "Cheap antifouling paint, bulk", "spam", "Marine Deals", null, null, "2026-03-26T05:59:00Z", "2026-03-26T05:59:00Z", 1, []],
        [2268, "Reciprocal clubs in Brittany", "closed", "Hugh Penrose", "M-0071", "Joan", "2026-03-25T14:47:00Z", null, 2, []],
        [2267, "Trailer left in bay 14", "active", "Denise Rowntree", "M-0422", "Trevor", "2026-03-25T09:31:00Z", "2026-04-07T07:58:00Z", 5, ["boatyard"]],
        [2266, "Resigning my membership", "closed", "Edwin Marsh", "M-0310", "Joan", "2026-03-24T18:19:00Z", null, 3, ["membership"]],
        [2265, "Lift-in dates", "closed", "Fiona Garrick", "M-0538", "Trevor", "2026-03-24T10:02:00Z", null, 2, ["boatyard"]],
        [2264, "Minutes of the general meeting", "closed", "Bill Oakley", "M-0027", "Joan", "2026-03-23T12:55:00Z", null, 2, []],
        [2263, "Insurance certificate attached", "closed", "Samir Khoury", "M-0697", "Joan", "2026-03-22T19:30:00Z", null, 2, ["moorings"]],
        [2262, "Volunteer for the open day", "pending", "Lorna Tait", "M-0349", "Trevor", "2026-03-21T10:44:00Z", null, 2, ["events"]],
        [2261, "Parking permit", "closed", "Harriet Moss", "M-0149", "Joan", "2026-03-20T08:36:00Z", null, 2, []],
        [2260, "Damaged pontoon cleat, berth 22", "closed", "Neil Cobham", "M-0561", "Trevor", "2026-03-19T16:11:00Z", null, 3, ["moorings"]],
    ];
    const conversations = rows.map(([number, subject, status, name, membershipNumber, assignee, createdAt, waitingSince, messageCount, tags]) => ({
        id: "cnv_" + (number * 37 + 100000), number, subject, status,
        customer: { name, email: name.toLowerCase().split(" ").join(".") + "@mail.example", membershipNumber },
        assignee, createdAt, waitingSince, messageCount, tags,
    }));

    return {
        listConversations({ status, assignee, page = 1 }) {
            const found = conversations.filter(c => (!status || c.status === status) && (!assignee || c.assignee === assignee));
            return { conversations: found.slice((page - 1) * 15, page * 15), page, totalPages: Math.max(1, Math.ceil(found.length / 15)) };
        },
    };
}
