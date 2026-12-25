(now) => {
    const item = (sku, name, quantity, unitPrice, shipmentId) => ({ sku: sku, name: name, quantity: quantity, unitPrice: unitPrice, shipmentId: shipmentId });

    // newest first
    const orders = [
        ["SO-58833", "Lena Fischer", "928-555-0143", ["77 Aspen Way", "Flagstaff", "AZ", "86001"], "2026-03-09T21:14:00Z", "processing", [
            item("MAR-SOF-GR", "Marlow sofa, grey", 1, 1149, null),
        ]],
        ["SO-58820", "Tom Beckett", "505-555-0118", ["310 Canyon Rd", "Santa Fe", "NM", "87501"], "2026-03-07T16:02:00Z", "cancelled", [
            item("JUN-COF-OA", "Juniper coffee table, oak", 1, 329, null),
        ]],
        ["SO-58815", "Priya Raman", "480-555-0176", ["1908 E Harmony Ave", "Mesa", "AZ", "85204"], "2026-03-06T18:47:00Z", "shipped", [
            item("ARD-LMP-BK", "Arden desk lamp, black", 2, 64, "S-91495"),
        ]],
        ["SO-58801", "Carmen Delgado", "505-555-0162", ["4412 Silver Ave SE", "Albuquerque", "NM", "87108"], "2026-03-04T15:33:00Z", "shipped", [
            item("JUN-SID-WA", "Juniper side table, walnut", 1, 149, "S-91480"),
        ]],
        ["SO-58790", "Rosa Delgado", "520-555-0127", ["2236 N Treat Ave", "Tucson", "AZ", "85716"], "2026-03-03T19:20:00Z", "shipped", [
            item("HOL-BC5-WA", "Hollis 5-shelf bookcase, walnut", 1, 389, "S-91466"),
            item("IRN-BKE-02", "Iron bookends, set of 2", 1, 34, "S-91467"),
        ]],
        ["SO-58774", "Whitney Cole", "520-555-0191", ["815 E Linden St", "Tucson", "AZ", "85719"], "2026-03-02T17:05:00Z", "shipped", [
            item("HOL-BC5-WH", "Hollis 5-shelf bookcase, white", 1, 369, "S-91450"),
        ]],
        ["SO-58702", "Grant Ellison", null, ["1540 Pearl St", "Boulder", "CO", "80302"], "2026-02-26T20:41:00Z", "completed", [
            item("MAR-ARM-GN", "Marlow armchair, green", 1, 579, "S-91377"),
        ]],
        ["SO-58655", "Miguel Delgado", "915-555-0109", ["6021 Montana Ave", "El Paso", "TX", "79925"], "2026-02-24T14:58:00Z", "completed", [
            item("HOL-BC3-OA", "Hollis 3-shelf bookcase, oak", 1, 259, "S-91302"),
        ]],
        ["SO-58640", "Omar Haddad", "602-555-0135", ["3301 N 7th St", "Phoenix", "AZ", "85014"], "2026-02-23T22:10:00Z", "completed", [
            item("KIT-STL-BI", "Kit stool, birch", 4, 79, "S-91288"),
        ]],
        ["SO-58112", "Rosa Delgado", "520-555-0127", ["2236 N Treat Ave", "Tucson", "AZ", "85716"], "2026-01-14T18:36:00Z", "completed", [
            item("ARD-LMP-BR", "Arden desk lamp, brass", 1, 72, "S-90211"),
        ]],
    ].map(o => ({
        id: o[0],
        customerName: o[1],
        phone: o[2],
        shippingAddress: { street: o[3][0], city: o[3][1], state: o[3][2], zip: o[3][3] },
        placedAt: o[4],
        status: o[5],
        items: o[6],
    }));

    // id, carrier, tracking number, status, weight, promised, expected or delivered, scans
    const shipments = [
        ["S-91495", "ParcelWest", "PW77120934481", "label_created", 9, "2026-03-16", "2026-03-16", []],
        ["S-91480", "Desert Freight", "DF2280419902", "in_transit", 31, "2026-03-12", "2026-03-12", [
            ["2026-03-10T23:15:00Z", "Pueblo, CO", "Departed terminal"],
            ["2026-03-09T18:40:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91467", "ParcelWest", "PW77120911265", "delivered", 6, "2026-03-09", "2026-03-07", [
            ["2026-03-07T20:12:00Z", "Tucson, AZ", "Delivered, left at front door"],
            ["2026-03-07T14:35:00Z", "Tucson, AZ", "Out for delivery"],
            ["2026-03-06T09:50:00Z", "Phoenix, AZ", "Departed hub"],
            ["2026-03-04T23:30:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91466", "Desert Freight", "DF2280417745", "delayed", 94, "2026-03-11", "2026-03-13", [
            ["2026-03-10T20:20:00Z", "Phoenix, AZ", "Held at terminal, missed the truck to Tucson"],
            ["2026-03-10T11:45:00Z", "Phoenix, AZ", "Arrived at terminal"],
            ["2026-03-08T22:10:00Z", "Albuquerque, NM", "Departed terminal"],
            ["2026-03-07T15:30:00Z", "Albuquerque, NM", "Arrived at terminal"],
            ["2026-03-05T19:05:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91450", "Desert Freight", "DF2280416230", "out_for_delivery", 92, "2026-03-11", "2026-03-11", [
            ["2026-03-11T14:50:00Z", "Tucson, AZ", "Out for delivery"],
            ["2026-03-10T13:05:00Z", "Tucson, AZ", "Arrived at terminal"],
            ["2026-03-08T22:10:00Z", "Albuquerque, NM", "Departed terminal"],
            ["2026-03-04T19:20:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91377", "Desert Freight", "DF2280409518", "delivered", 58, "2026-03-05", "2026-03-04", [
            ["2026-03-04T17:25:00Z", "Boulder, CO", "Delivered, signed by G. Ellison"],
            ["2026-03-04T14:10:00Z", "Boulder, CO", "Out for delivery"],
            ["2026-03-02T18:55:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91302", "Desert Freight", "DF2280402276", "delivered", 63, "2026-03-03", "2026-03-02", [
            ["2026-03-02T21:40:00Z", "El Paso, TX", "Delivered, signed by M. Delgado"],
            ["2026-03-02T15:15:00Z", "El Paso, TX", "Out for delivery"],
            ["2026-02-28T03:30:00Z", "Albuquerque, NM", "Departed terminal"],
            ["2026-02-26T19:10:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-91288", "ParcelWest", "PW77120874410", "delivered", 38, "2026-03-02", "2026-02-28", [
            ["2026-02-28T19:02:00Z", "Phoenix, AZ", "Delivered, left with neighbor"],
            ["2026-02-28T14:20:00Z", "Phoenix, AZ", "Out for delivery"],
            ["2026-02-25T23:30:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
        ["S-90211", "ParcelWest", "PW77120533907", "delivered", 5, "2026-01-20", "2026-01-19", [
            ["2026-01-19T21:33:00Z", "Tucson, AZ", "Delivered, left at front door"],
            ["2026-01-19T15:05:00Z", "Tucson, AZ", "Out for delivery"],
            ["2026-01-15T23:30:00Z", "Denver, CO", "Picked up from warehouse"],
        ]],
    ].map(s => ({
        id: s[0],
        carrier: s[1],
        trackingNumber: s[2],
        status: s[3],
        weightLb: s[4],
        promisedDate: s[5],
        estimatedDate: s[6],
        events: s[7].map(e => ({ time: e[0], location: e[1], description: e[2] })),
    }));

    return {
        searchOrders({ orderId, customerName }) {
            if (!orderId && !customerName) throw new Error("Give an order number or a customer name");
            return orders.filter(o =>
                (!orderId || o.id === orderId) &&
                (!customerName || o.customerName.toLowerCase().indexOf(customerName.toLowerCase()) !== -1));
        },
        getShipment({ shipmentId }) {
            const found = shipments.filter(s => s.id === shipmentId);
            if (found.length === 0) throw new Error("No shipment with id " + shipmentId);
            return found[0];
        },
    };
}
