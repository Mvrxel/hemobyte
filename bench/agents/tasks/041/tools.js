(now) => {
    // reference, recipient, postcode, service, posted, status, delivered, grams, pence
    const rows = [
        ["B-1893", "Alison Pryce", "SY1 2DP", "express", null, "created", null, 640, 685],
        ["B-1880", "Gwen Tudor", "LL57 1RR", "standard", null, "cancelled", null, 410, 345],
        ["B-1892", "Martin Oakes", "BS6 5QA", "express", "2026-04-21", "in_transit", null, 820, 685],
        ["B-1891", "Priti Shah", "LE2 3TG", "standard", "2026-04-21", "in_transit", null, 390, 345],
        ["B-1889", "Hugh Lennox", "EH9 1JZ", "express", "2026-04-20", "in_transit", null, 1450, 895],
        ["B-1888", "Dorothy Marsh", "NR2 4PF", "express", "2026-04-20", "delivered", "2026-04-21T10:42:00Z", 510, 685],
        ["B-1887", "Callum Reid", "G12 8LN", "express", "2026-04-17", "in_transit", null, 960, 685],
        ["B-1886", "Sue Partridge", "TA1 3XZ", "standard", "2026-04-17", "in_transit", null, 700, 345],
        ["B-1884", "Owen Bevan", "SA2 0GB", "express", "2026-04-16", "in_transit", null, 1120, 895],
        ["B-1883", "Frances Ikin", "S10 2SE", "express", "2026-04-16", "delivered", "2026-04-20T13:05:00Z", 580, 685],
        ["B-1881", "Tom Hallett", "EX4 6NA", "standard", "2026-04-14", "delivered", "2026-04-21T09:18:00Z", 450, 345],
        ["B-1879", "Rachel Dunne", "BT9 5AF", "express", "2026-04-13", "delivered", "2026-04-17T11:31:00Z", 730, 895],
        ["B-1878", "Leonard Voss", "CB4 1DH", "express", "2026-04-13", "delivered", "2026-04-15T12:20:00Z", 620, 685],
        [null, "Mum", "HR9 5HR", "standard", "2026-04-13", "delivered", "2026-04-16T10:02:00Z", 1900, 495],
        ["B-1876", "Imogen Clarke", "YO24 1LR", "express", "2026-04-09", "in_transit", null, 880, 685],
        ["B-1875", "Peter Nwosu", "SE22 8HJ", "express", "2026-04-09", "delivered", "2026-04-14T14:47:00Z", 470, 685],
        ["B-1874", "Bethan Rowlands", "SY23 1NG", "express", "2026-04-08", "delivered", "2026-04-10T09:55:00Z", 540, 685],
        ["B-1872", "Graham Tilley", "PL4 8DR", "standard", "2026-04-07", "delivered", "2026-04-17T15:26:00Z", 360, 345],
        ["B-1871", "Nicola Frost", "M20 2WF", "express", "2026-04-02", "delivered", "2026-04-09T10:11:00Z", 1040, 895],
        ["B-1870", "Edward Sands", "OX2 6TP", "express", "2026-04-02", "delivered", "2026-04-08T16:38:00Z", 690, 685],
        ["B-1868", "Harriet Moon", "LA1 4YW", "express", "2026-04-01", "delivered", "2026-04-10T11:09:00Z", 770, 685],
        ["B-1867", "Vikram Desai", "B29 6BD", "express", "2026-04-01", "delivered", "2026-04-08T09:33:00Z", 500, 685],
        ["B-1866", "Joyce Abbott", "DT1 1UZ", "express", "2026-03-31", "delivered", "2026-04-04T08:57:00Z", 430, 685],
        ["B-1864", "Stuart Finlay", "AB24 3FX", "express", "2026-03-30", "delivered", "2026-04-07T13:44:00Z", 1330, 895],
        ["B-1863", "Megan Astley", "CF24 3AA", "express", "2026-03-30", "delivered", "2026-04-02T15:12:00Z", 610, 685],
        ["B-1862", "Colin Barr", "NE2 4HH", "standard", "2026-03-27", "delivered", "2026-04-08T10:40:00Z", 520, 345],
        ["B-1860", "Theresa Quill", "IP1 3JT", "express", "2026-03-26", "delivered", "2026-04-01T12:03:00Z", 910, 685],
        ["B-1859", "Jamal Osei", "N16 8JN", "express", "2026-03-26", "delivered", "2026-03-30T09:21:00Z", 480, 685],
        ["B-1857", "Ruth Calloway", "TR1 2SE", "express", "2026-03-24", "delivered", "2026-03-30T10:50:00Z", 840, 685],
        ["B-1856", "Ian Whitely", "HX1 5AY", "express", "2026-03-24", "delivered", "2026-03-27T14:16:00Z", 570, 685],
        ["B-1854", "Philippa Snow", "GL50 4AZ", "express", "2026-03-19", "delivered", "2026-03-23T11:27:00Z", 660, 685],
        ["B-1853", "Aidan Kerr", "KY16 9AJ", "express", "2026-03-17", "delivered", "2026-03-24T12:58:00Z", 1210, 895],
        ["B-1851", "Lorna Beck", "CA11 7EH", "standard", "2026-03-16", "delivered", "2026-03-20T10:19:00Z", 400, 345],
        ["B-1850", "Samuel Pike", "BA1 5LR", "express", "2026-03-12", "delivered", "2026-03-19T13:36:00Z", 750, 685],
        ["B-1848", "Olive Trent", "NG7 2RD", "express", "2026-03-12", "delivered", "2026-03-16T09:48:00Z", 530, 685],
        [null, "Hay Book Fair", "HR3 5AA", "standard", "2026-03-10", "delivered", "2026-03-12T08:35:00Z", 1980, 495],
        ["B-1845", "Desmond Yarrow", "TN4 9XQ", "express", "2026-03-05", "delivered", "2026-03-12T15:02:00Z", 890, 685],
        ["B-1843", "Kate Morland", "LS6 3HN", "express", "2026-03-05", "delivered", "2026-03-09T11:15:00Z", 620, 685],
        ["B-1841", "Neil Garrow", "IV2 3PJ", "standard", "2026-03-02", "delivered", "2026-03-11T12:44:00Z", 470, 345],
        ["B-1839", "Sheila Pound", "WR1 2JN", "express", "2026-02-26", "delivered", "2026-02-27T10:08:00Z", 710, 685],
        ["B-1836", "Anthony Leigh", "CT1 2UD", "express", "2026-02-23", "delivered", "2026-02-26T14:29:00Z", 560, 685],
    ];
    const parcels = rows.map((r, i) => ({
        trackingNumber: "SW" + (604118290 - i * 1373) + "GB",
        reference: r[0],
        recipient: r[1],
        postcode: r[2],
        service: r[3],
        postedOn: r[4],
        status: r[5],
        deliveredAt: r[6],
        weightGrams: r[7],
        pricePence: r[8],
    }));

    const shared = { newYear: ["2026-01-01", "New Year's Day"], goodFriday: ["2026-04-03", "Good Friday"], easterMonday: ["2026-04-06", "Easter Monday"], earlyMay: ["2026-05-04", "Early May bank holiday"], spring: ["2026-05-25", "Spring bank holiday"], christmas: ["2026-12-25", "Christmas Day"], boxing: ["2026-12-28", "Boxing Day (substitute day)"] };
    const holidays = {
        "england-and-wales": [shared.newYear, shared.goodFriday, shared.easterMonday, shared.earlyMay, shared.spring, ["2026-08-31", "Summer bank holiday"], shared.christmas, shared.boxing],
        "scotland": [shared.newYear, ["2026-01-02", "2nd January"], shared.goodFriday, shared.earlyMay, shared.spring, ["2026-08-03", "Summer bank holiday"], ["2026-11-30", "St Andrew's Day"], shared.christmas, shared.boxing],
        "northern-ireland": [shared.newYear, ["2026-03-17", "St Patrick's Day"], shared.goodFriday, shared.easterMonday, shared.earlyMay, shared.spring, ["2026-07-13", "Battle of the Boyne (substitute day)"], ["2026-08-31", "Summer bank holiday"], shared.christmas, shared.boxing],
    };

    return {
        listParcels({ postedFrom, postedTo, service, cursor }) {
            const found = parcels.filter(p =>
                (!service || p.service === service) &&
                (!postedFrom || (p.postedOn !== null && p.postedOn >= postedFrom)) &&
                (!postedTo || (p.postedOn !== null && p.postedOn <= postedTo)));
            let start = 0;
            if (cursor) {
                if (!/^after_[0-9]+$/.test(cursor)) throw new Error("Invalid cursor");
                start = Number(cursor.slice(6));
            }
            return { parcels: found.slice(start, start + 25).map(p => ({ ...p })), nextCursor: start + 25 < found.length ? "after_" + (start + 25) : null };
        },
        getBankHolidays({ year, division }) {
            if (!holidays[division]) throw new Error("Unknown division: " + division);
            if (year !== 2026) throw new Error("No data for the year " + year);
            return holidays[division].map(([date, title]) => ({ date, title }));
        },
    };
}
