(now) => {
    const rows = [
        ["MV-604031", "2026-03-27T10:12", "2026-04-01T09:40", "delivered", "Ingunn Aasen", "Intensive care", 14, 18240],
        ["MV-604038", "2026-03-30T09:05", "2026-04-07T11:15", "delivered", "Terje Moen", "Surgery", 6, 9415.5],
        ["MV-604044", "2026-04-01T08:50", "2026-04-08T10:20", "delivered", "Ingunn Aasen", "Intensive care", 9, 12880],
        ["MV-604047", "2026-04-01T15:20", "2026-04-10T09:05", "delivered", "Kari Solheim", "Maternity", 4, 3120],
        ["MV-604051", "2026-04-02T11:30", "2026-04-14T12:45", "delivered", "Jonas Lie", "Emergency", 11, 22650.75],
        ["MV-604058", "2026-04-07T09:14", "2026-04-09T10:10", "delivered", "Terje Moen", "Surgery", 21, 41300],
        ["MV-604059", "2026-04-07T13:48", "2026-04-13T09:35", "delivered", "Kari Solheim", "Maternity", 3, 1985],
        ["MV-604063", "2026-04-08T07:55", "2026-04-13T10:50", "delivered", "Silje Berg", "Laboratory", 17, 27430],
        ["MV-604066", "2026-04-08T14:26", "2026-04-14T09:20", "delivered", "Ingunn Aasen", "Intensive care", 5, 6040],
        ["MV-604070", "2026-04-09T10:40", null, "cancelled", "Silje Berg", "Laboratory", 2, 15900],
        ["MV-604074", "2026-04-10T12:05", "2026-04-14T09:20", "delivered", "Jonas Lie", "Emergency", 8, 8712],
        ["MV-604077", "2026-04-10T16:31", "2026-04-16T13:25", "delivered", "Terje Moen", "Surgery", 12, 19055],
        ["MV-604080", "2026-04-12T19:10", "2026-04-17T10:30", "delivered", "Jonas Lie", "Emergency", 6, 7344.25],
        ["MV-604083", "2026-04-13T08:22", "2026-04-15T11:00", "delivered", "Ingunn Aasen", "Intensive care", 10, 13760],
        ["MV-604085", "2026-04-13T11:37", "2026-04-21T09:55", "delivered", "Silje Berg", "Laboratory", 1, 34900],
        ["MV-604091", "2026-04-14T09:46", "2026-04-17T10:30", "delivered", "Kari Solheim", "Maternity", 7, 5230],
        ["MV-604094", "2026-04-14T14:58", "2026-04-20T12:10", "delivered", "Terje Moen", "Surgery", 15, 28115],
        ["MV-604099", "2026-04-15T10:03", "2026-04-17T10:30", "delivered", "Bente Ruud", "Pharmacy", 24, 51870],
        ["MV-604102", "2026-04-16T13:12", "2026-04-22T09:15", "delivered", "Ingunn Aasen", "Intensive care", 4, 4460],
        ["MV-604106", "2026-04-17T08:31", "2026-04-21T09:55", "delivered", "Jonas Lie", "Emergency", 9, 10325],
        ["MV-604109", "2026-04-17T15:44", "2026-04-23T10:40", "delivered", "Bente Ruud", "Pharmacy", 13, 26740],
        ["MV-604113", "2026-04-20T09:27", "2026-04-22T09:15", "delivered", "Terje Moen", "Surgery", 18, 33290],
        ["MV-604118", "2026-04-21T12:50", "2026-04-24T14:05", "delivered", "Kari Solheim", "Maternity", 5, 3890],
        ["MV-604121", "2026-04-21T14:19", "2026-04-28T09:30", "delivered", "Silje Berg", "Laboratory", 7, 16480],
        ["MV-604126", "2026-04-22T10:08", "2026-04-27T11:45", "delivered", "Ingunn Aasen", "Intensive care", 12, 15120],
        ["MV-604129", "2026-04-23T08:17", "2026-04-27T11:45", "delivered", "Jonas Lie", "Emergency", 6, 6975],
        ["MV-604133", "2026-04-24T11:55", null, "open", "Bente Ruud", "Pharmacy", 3, 48200],
        ["MV-604137", "2026-04-27T09:33", "2026-04-29T10:00", "delivered", "Terje Moen", "Surgery", 16, 24610],
        ["MV-604140", "2026-04-28T13:05", "2026-05-04T09:50", "delivered", "Kari Solheim", "Maternity", 8, 7015],
        ["MV-604143", "2026-04-28T15:26", "2026-05-05T10:35", "delivered", "Ingunn Aasen", "Intensive care", 11, 14230],
        ["MV-604148", "2026-04-29T10:45", "2026-05-06T09:10", "delivered", "Silje Berg", "Laboratory", 5, 9860],
        ["MV-604152", "2026-04-30T12:20", null, "open", "Jonas Lie", "Emergency", 10, 11540],
        ["MV-604155", "2026-04-30T14:42", null, "open", "Bente Ruud", "Pharmacy", 19, 39975],
        ["MV-604160", "2026-05-04T09:00", null, "open", "Terje Moen", "Surgery", 14, 21380],
        ["MV-604163", "2026-05-05T10:31", null, "open", "Ingunn Aasen", "Intensive care", 6, 8290],
    ];
    const orders = rows.map(([orderNumber, orderedAt, deliveredAt, status, orderedBy, department, itemCount, totalNok]) => ({
        orderNumber,
        // Norway changes to summer time on 29 March 2026.
        orderedAt: orderedAt + (orderedAt < "2026-03-29" ? ":00+01:00" : ":00+02:00"),
        orderedBy,
        department,
        status,
        deliveredAt: deliveredAt ? deliveredAt + ":00+02:00" : null,
        itemCount,
        totalNok,
        trackingNumber: deliveredAt ? "70722" + orderNumber.slice(3) + "18" : null,
    })).reverse();
    const holidays = {
        NO: [
            ["2026-01-01", "New Year's Day", "Første nyttårsdag"],
            ["2026-04-02", "Maundy Thursday", "Skjærtorsdag"],
            ["2026-04-03", "Good Friday", "Langfredag"],
            ["2026-04-05", "Easter Sunday", "Første påskedag"],
            ["2026-04-06", "Easter Monday", "Andre påskedag"],
            ["2026-05-01", "Labour Day", "Arbeidernes dag"],
            ["2026-05-14", "Ascension Day", "Kristi himmelfartsdag"],
            ["2026-05-17", "Constitution Day", "Grunnlovsdagen"],
            ["2026-05-24", "Whit Sunday", "Første pinsedag"],
            ["2026-05-25", "Whit Monday", "Andre pinsedag"],
            ["2026-12-25", "Christmas Day", "Første juledag"],
            ["2026-12-26", "Boxing Day", "Andre juledag"],
        ],
        SE: [
            ["2026-01-01", "New Year's Day", "Nyårsdagen"],
            ["2026-01-06", "Epiphany", "Trettondedag jul"],
            ["2026-04-03", "Good Friday", "Långfredagen"],
            ["2026-04-05", "Easter Sunday", "Påskdagen"],
            ["2026-04-06", "Easter Monday", "Annandag påsk"],
            ["2026-05-01", "Labour Day", "Första maj"],
            ["2026-05-14", "Ascension Day", "Kristi himmelsfärdsdag"],
            ["2026-05-24", "Whit Sunday", "Pingstdagen"],
            ["2026-06-06", "National Day", "Sveriges nationaldag"],
            ["2026-06-20", "Midsummer Day", "Midsommardagen"],
            ["2026-10-31", "All Saints' Day", "Alla helgons dag"],
            ["2026-12-25", "Christmas Day", "Juldagen"],
            ["2026-12-26", "Boxing Day", "Annandag jul"],
        ],
        DK: [
            ["2026-01-01", "New Year's Day", "Nytårsdag"],
            ["2026-04-02", "Maundy Thursday", "Skærtorsdag"],
            ["2026-04-03", "Good Friday", "Langfredag"],
            ["2026-04-05", "Easter Sunday", "Påskedag"],
            ["2026-04-06", "Easter Monday", "Anden påskedag"],
            ["2026-05-14", "Ascension Day", "Kristi himmelfartsdag"],
            ["2026-05-24", "Whit Sunday", "Pinsedag"],
            ["2026-05-25", "Whit Monday", "Anden pinsedag"],
            ["2026-12-25", "Christmas Day", "Juledag"],
            ["2026-12-26", "Boxing Day", "Anden juledag"],
        ],
    };
    return {
        listOrders({ orderedFrom, orderedTo, status, page = 1 }) {
            const found = orders.filter(o => {
                const day = o.orderedAt.slice(0, 10);
                return (!orderedFrom || day >= orderedFrom.slice(0, 10))
                    && (!orderedTo || day <= orderedTo.slice(0, 10))
                    && (!status || o.status === status);
            });
            return { orders: found.slice((page - 1) * 20, page * 20), page, pageCount: Math.ceil(found.length / 20) };
        },
        listPublicHolidays({ countryCode, year }) {
            if (!holidays[countryCode]) throw new Error("Unknown country: " + countryCode);
            if (year !== 2026) throw new Error("No calendar for " + year);
            return holidays[countryCode].map(([date, name, localName]) => ({ date, name, localName }));
        },
    };
}
