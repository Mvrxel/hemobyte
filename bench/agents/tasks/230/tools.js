(now) => {
    const rows = [
        ["WB-7316208", "2026-01-06T20:14:00+01:00", "Marleen Claes", "marleen.claes@telmail.example", null, "Kortrijksesteenweg 212", "9000", "Gent", [["SC-1182", "Wool scarf, grey", null, 1, 29.95]], 34.9, "processing", null],
        ["WB-7315977", "2026-01-04T11:02:00+01:00", "Pieter Maes", "pieter.maes@telmail.example", "+32 470 55 01 18", "Diestsestraat 41", "3000", "Leuven", [["RC-2041", "Raincoat Oostduin, black", "L", 1, 119]], 119, "shipped", "SH-551902"],
        ["WB-7315040", "2025-12-22T09:37:00+01:00", "Marleen Wouters", "m.wouters@brugmail.example", "+32 470 55 01 63", "Langestraat 88", "8000", "Brugge", [["RC-2043", "Raincoat Oostduin, yellow", "38", 1, 119]], 119, "delivered", "SH-551377"],
        ["WB-7314811", "2025-12-18T16:45:00+01:00", "Marleen Claes", "marleen.claes@telmail.example", null, "Kortrijksesteenweg 212", "9000", "Gent", [["BT-0716", "Leather ankle boots, brown", "39", 1, 139.95]], 139.95, "delivered", "SH-551240"],
        ["WB-7314420", "2025-12-09T21:18:00+01:00", "Marleen De Smet", "marleen.desmet@brugmail.example", "+32 470 55 01 97", "Forelstraat 17", "9000", "Gent", [["RC-2042", "Raincoat Oostduin, navy", "42", 1, 119], ["UM-0031", "Folding umbrella, navy", null, 1, 19.95]], 138.95, "shipped", "SH-550986"],
        ["WB-7314266", "2025-12-07T13:29:00+01:00", "Johan Baert", "johan.marleen.baert@telmail.example", null, "Stationsstraat 5", "9300", "Aalst", [["GL-0440", "Leather gloves, black", "M", 2, 44.95]], 89.9, "delivered", "SH-550871"],
        ["WB-7313902", "2025-12-02T10:06:00+01:00", "Marleen Peeters", "marleen.peeters@telmail.example", "+32 470 55 01 22", "Naamsestraat 130", "3000", "Leuven", [["RC-2042", "Raincoat Oostduin, navy", "40", 1, 119]], 119, "cancelled", null],
        ["WB-7313455", "2025-11-26T18:51:00+01:00", "Anne-Marleen Jacobs", "am.jacobs@brugmail.example", null, "Brusselsesteenweg 340", "9050", "Gentbrugge", [["UM-0033", "Long umbrella, green", null, 1, 34.95]], 39.9, "delivered", "SH-550402"],
        ["WB-7312098", "2025-11-08T14:12:00+01:00", "Lieve Goossens", "lieve.goossens@telmail.example", "+32 470 55 01 45", "Veldstraat 61", "9000", "Gent", [["RC-2042", "Raincoat Oostduin, navy", "44", 1, 119]], 119, "delivered", "SH-549716"],
        ["WB-7309311", "2025-09-28T19:33:00+02:00", "Marleen Van Hecke", "marleen.vanhecke@telmail.example", "+32 470 55 01 71", "Sint-Lievenslaan 9", "9000", "Gent", [["RC-2041", "Raincoat Oostduin, black", "40", 1, 119]], 119, "delivered", "SH-547820"],
        ["WB-7302764", "2025-06-19T08:57:00+02:00", "Marleen De Smet", "marleen.desmet@brugmail.example", "+32 470 55 01 97", "Forelstraat 17", "9000", "Gent", [["SD-0205", "Leather sandals, tan", "41", 1, 79.95]], 79.95, "delivered", "SH-543115"],
    ];
    const orders = rows.map(([orderNumber, placedAt, name, email, phone, street, postalCode, city, items, total, status, shipmentId]) => ({
        orderNumber,
        placedAt,
        customer: { name, email, phone },
        shippingAddress: { street, postalCode, city, country: "BE" },
        items: items.map(([sku, itemName, size, quantity, price]) => ({ sku, name: itemName, size, quantity, price })),
        total,
        status,
        shipmentId,
    }));
    const event = (at, place, description) => ({ at, place, description });
    const delivered = (id, trackingNumber, day, offset, city) => ({
        id, carrier: "Pakkoro", trackingNumber, status: "delivered",
        events: [
            event(day + "T06:20:00" + offset, "Willebroek", "Parcel sorted"),
            event(day + "T13:48:00" + offset, city, "Delivered"),
        ],
    });
    const shipments = [
        {
            id: "SH-551902", carrier: "Pakkoro", trackingNumber: "3232 0088 5519 0217", status: "in_transit",
            events: [event("2026-01-07T17:40:00+01:00", "Willebroek", "Parcel received from the sender")],
        },
        {
            id: "SH-550986", carrier: "Pakkoro", trackingNumber: "3232 0088 5509 8644", status: "returning_to_sender",
            events: [
                event("2025-12-11T18:05:00+01:00", "Willebroek", "Parcel received from the sender"),
                event("2025-12-12T08:31:00+01:00", "Gent", "Out for delivery"),
                event("2025-12-12T14:16:00+01:00", "Gent", "Nobody at home, card left in the letter box"),
                event("2025-12-13T10:02:00+01:00", "Gent", "Ready for collection at pick-up point Press Shop Dampoort"),
                event("2025-12-29T09:10:00+01:00", "Gent", "Not collected in time, parcel goes back to the sender"),
                event("2026-01-05T16:22:00+01:00", "Willebroek", "Parcel at the sorting centre, waiting for transport to the sender"),
            ],
        },
        delivered("SH-551377", "3232 0088 5513 7709", "2025-12-24", "+01:00", "Brugge"),
        delivered("SH-551240", "3232 0088 5512 4081", "2025-12-20", "+01:00", "Gent"),
        delivered("SH-550871", "3232 0088 5508 7120", "2025-12-10", "+01:00", "Aalst"),
        delivered("SH-550402", "3232 0088 5504 0236", "2025-11-28", "+01:00", "Gentbrugge"),
        delivered("SH-549716", "3232 0088 5497 1655", "2025-11-12", "+01:00", "Gent"),
        delivered("SH-547820", "3232 0088 5478 2093", "2025-10-01", "+02:00", "Gent"),
        delivered("SH-543115", "3232 0088 5431 1508", "2025-06-23", "+02:00", "Gent"),
    ];
    return {
        searchOrders({ query, placedFrom, placedTo, page = 1 }) {
            const text = query.trim().toLowerCase();
            if (!text) throw new Error("The query is empty");
            const found = orders.filter(o => [o.customer.name, o.customer.email, o.orderNumber].some(s => s.toLowerCase().includes(text))
                && (!placedFrom || o.placedAt.slice(0, 10) >= placedFrom.slice(0, 10))
                && (!placedTo || o.placedAt.slice(0, 10) <= placedTo.slice(0, 10)));
            return { orders: found.slice((page - 1) * 20, page * 20), totalCount: found.length };
        },
        getShipment({ shipmentId }) {
            const shipment = shipments.find(s => s.id === shipmentId);
            if (!shipment) throw new Error("Shipment not found: " + shipmentId);
            return shipment;
        },
    };
}
