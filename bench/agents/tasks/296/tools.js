(now) => {
    const customers = [
        { id: "CU-2014", name: "Aldenkamp Techniek", contactName: "Joris Aldenkamp", email: "logistiek@aldenkamp-techniek.nl", phone: "+31 10 555 0142", country: "NL" },
        { id: "CU-2027", name: "Brouwer Medical", contactName: "Saskia Brouwer", email: "inkoop@brouwer-medical.nl", phone: "+31 30 555 0118", country: "NL" },
        { id: "CU-2031", name: "Ruhrwerk Anlagenbau", contactName: "Heike Stratmann", email: "wareneingang@ruhrwerk-anlagenbau.de", phone: "+49 201 555 0190", country: "DE" },
        { id: "CU-2045", name: "Vandamme & Zonen", contactName: null, email: null, phone: "+32 9 555 0133", country: "BE" },
        { id: "CU-2052", name: "Nordsee Kälte GmbH", contactName: "Finn Harms", email: "f.harms@nordsee-kaelte.de", phone: "+49 471 555 0127", country: "DE" },
        { id: "CU-2068", name: "Ateliers Morvan", contactName: "Claire Morvan", email: "reception@ateliers-morvan.fr", phone: "+33 3 55 50 01 64", country: "FR" },
        { id: "CU-2073", name: "Gemeente Dordrecht, Magazijn", contactName: "Peter Hoek", email: "magazijn@dordrecht-werven.nl", phone: "+31 78 555 0109", country: "NL" },
        { id: "CU-2080", name: "Lindqvist Marin", contactName: "Eva Lindqvist", email: "eva@lindqvist-marin.se", phone: "+46 31 555 01 71", country: "SE" },
        { id: "CU-2096", name: "Peeters Elektro", contactName: "Wout Peeters", email: "bestellingen@peeters-elektro.be", phone: "+32 3 555 0186", country: "BE" },
        { id: "CU-2101", name: "Tuincentrum De Linde", contactName: "Anneke Smit", email: null, phone: "+31 182 555 0155", country: "NL" },
        { id: "CU-2119", name: "Oberland Werkzeuge", contactName: "Matthias Kranz", email: "einkauf@oberland-werkzeuge.de", phone: "+49 8821 555 012", country: "DE" },
    ];
    const cities = ["Rotterdam", "Utrecht", "Essen", "Gent", "Bremerhaven", "Lille", "Dordrecht", "Göteborg", "Antwerpen", "Gouda", "Garmisch-Partenkirchen"];
    const warehouses = ["RTM", "VNL", "RTM", "ANR", "RTM"];
    const days = ["2026-11-17", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-17", "2026-11-19"];
    const openStatuses = ["planned", "picking", "planned", "packed", "planned", "packed", "picking"];
    const carriers = ["Maasvlakte Trucking", "Eurolinie", null, "Van Rijn Transport"];

    const shipments = [];
    for (let i = 0; i < 112; i++) {
        const c = (i * 4 + Math.floor(i / 9)) % customers.length;
        const plannedDeparture = days[(i + Math.floor(i / 6)) % days.length];
        const status = plannedDeparture === "2026-11-16" ? (i % 3 === 0 ? "loaded" : "departed") : openStatuses[(i * 3) % openStatuses.length];
        shipments.push({
            id: "SH-" + (704210 + i * 3),
            warehouse: warehouses[i % warehouses.length],
            customerId: customers[c].id,
            plannedDeparture,
            status,
            holdReason: null,
            colli: 1 + (i * 7) % 18,
            weightKg: 24 + (i * 173) % 2900,
            destinationCity: cities[c],
            carrier: carriers[(i * 3) % carriers.length],
        });
    }

    const change = (id, changes) => {
        const i = shipments.findIndex(s => s.id === id);
        shipments[i] = { ...shipments[i], ...changes };
    };
    change("SH-704246", { status: "loaded" });
    change("SH-704402", { status: "loaded" });
    change("SH-704531", { status: "loaded" });
    change("SH-704330", { status: "cancelled", carrier: null });
    change("SH-704432", { status: "cancelled", carrier: null });

    let holdCalls = 0;
    let mails = 0;

    return {
        holdShipment({ shipmentId, reason }) {
            holdCalls++;
            if (holdCalls % 9 === 4) throw new Error("Warehouse system busy, please try again");
            const found = shipments.find(s => s.id === shipmentId);
            if (!found) throw new Error("Unknown shipment " + shipmentId);
            if (!reason) throw new Error("A reason is required");
            if (found.status === "loaded") throw new Error("Shipment " + shipmentId + " is already loaded on a sealed trailer");
            if (found.status === "departed") throw new Error("Shipment " + shipmentId + " has already departed");
            if (found.status === "cancelled") throw new Error("Shipment " + shipmentId + " is cancelled");
            if (found.status === "on_hold") throw new Error("Shipment " + shipmentId + " is already on hold");
            found.status = "on_hold";
            found.holdReason = reason;
            return { ...found };
        },
        getCustomer({ customerId }) {
            const customer = customers.find(c => c.id === customerId);
            if (!customer) throw new Error("Unknown customer " + customerId);
            return customer;
        },
        sendEmail({ to, subject, body }) {
            if (!to || !to.includes("@")) throw new Error("Invalid recipient address");
            if (!subject || !body) throw new Error("Subject and body must not be empty");
            mails++;
            return { messageId: "M-" + (318840 + mails) };
        },
        listShipments({ warehouse, plannedDeparture, customerId, page = 1 }) {
            const found = shipments.filter(s =>
                (!warehouse || s.warehouse === warehouse) &&
                (!plannedDeparture || s.plannedDeparture === plannedDeparture) &&
                (!customerId || s.customerId === customerId));
            return {
                shipments: found.slice((page - 1) * 25, page * 25).map(s => ({ ...s })),
                total: found.length,
                nextPage: page * 25 < found.length ? page + 1 : null,
            };
        },
    };
}
