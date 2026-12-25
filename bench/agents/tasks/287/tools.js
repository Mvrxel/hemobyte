(now) => {
    const customers = [
        ["K-10284", "Mrs", "Anne", "Pedersen", "Vestergade 41", "8000", "Aarhus C"],
        ["K-10933", "Mr", "Jens", "Pedersen", "Skovvangsvej 112", "8200", "Aarhus N"],
        ["K-11570", "Mrs", "Lone", "Pedersen", "Hunderupvej 8", "5000", "Odense C"],
        ["K-12046", null, "Camilla", "Pedersen", "Silkeborgvej 230", "8230", "Åbyhøj"],
        ["K-12418", "Ms", "Sofie", "Pedersen", "Langelandsgade 77", "8000", "Aarhus C"],
        ["K-13305", "Mrs", "Birthe", "Pedersen", "Rosenvangs Allé 19", "8260", "Viby J"],
        ["K-10671", "Mr", "Henrik", "Petersen", "Amagerbrogade 154", "2300", "København S"],
        ["K-11892", "Mrs", "Kirsten", "Petersen", "Tordenskjoldsgade 26", "8200", "Aarhus N"],
        ["K-12750", "Mrs", "Mette", "Petersen", "Ryesgade 5", "8000", "Aarhus C"],
        ["K-13127", "Ms", "Ida", "Petersen", "Algade 60", "9000", "Aalborg"],
        ["K-12903", "Mrs", "Hanne", "Poulsen", "Randersvej 88", "8200", "Aarhus N"],
    ].map(([id, title, firstName, lastName, street, postcode, city], i) => ({
        id, title, firstName, lastName, street, postcode, city,
        email: i % 5 === 3 ? null : firstName.toLowerCase() + "." + lastName.toLowerCase() + "@mail.example",
        phone: i % 4 === 2 ? null : "+45 32 55 01 " + (20 + i * 7),
    }));

    const cases = [
        {
            id: "S-26-3391", customerId: "K-10284", productType: "car_seat", productName: "Lomma i-Size", subject: "Buckle hard to open", openedOn: "2026-10-21", status: "closed", handler: "Freja Holm", purchasedOn: "2026-02-11",
            entries: [
                { at: "2026-10-21T08:14:00Z", type: "message_in", author: "Anne Pedersen", text: "The buckle of our car seat is so stiff that I need both hands to open it." },
                { at: "2026-10-22T09:30:00Z", type: "message_out", author: "Freja Holm", text: "Please rinse the buckle with warm water, without soap. That removes crumbs and juice. Let us know if it does not help." },
                { at: "2026-10-26T17:52:00Z", type: "message_in", author: "Anne Pedersen", text: "That did it, thank you!" },
            ],
        },
        {
            id: "S-25-1874", customerId: "K-10284", productType: "stroller", productName: "Vandra 2", subject: "Rear wheel squeaks", openedOn: "2025-05-06", status: "closed", handler: "Oliver Bech", purchasedOn: "2024-08-30",
            entries: [
                { at: "2025-05-06T12:03:00Z", type: "message_in", author: "Anne Pedersen", text: "One of the back wheels squeaks all the time." },
                { at: "2025-05-07T07:45:00Z", type: "message_out", author: "Oliver Bech", text: "A drop of silicone spray on the axle will stop the noise. Please do not use oil." },
            ],
        },
        {
            id: "S-26-3420", customerId: "K-10933", productType: "high_chair", productName: "Tilda", subject: "Missing screws in the box", openedOn: "2026-10-28", status: "closed", handler: "Nikolaj Friis", purchasedOn: "2026-10-24",
            entries: [
                { at: "2026-10-28T18:20:00Z", type: "message_in", author: "Jens Pedersen", text: "Two of the long screws were missing." },
                { at: "2026-10-29T08:05:00Z", type: "message_out", author: "Nikolaj Friis", text: "Sorry about that. A new bag of screws is in the post today." },
            ],
        },
        {
            id: "S-26-3158", customerId: "K-12418", productType: "stroller", productName: "Vandra 3", subject: "Brake does not lock on slopes", openedOn: "2026-09-16", status: "waiting_for_customer", handler: "Oliver Bech", purchasedOn: "2026-05-02",
            entries: [
                { at: "2026-09-16T10:41:00Z", type: "message_in", author: "Sofie Pedersen", text: "When I park the stroller on a slope the brake slips." },
                { at: "2026-09-17T09:12:00Z", type: "message_out", author: "Oliver Bech", text: "Could you send us a short video of the brake pedal? Then we can see if it needs adjusting." },
            ],
        },
        {
            id: "S-26-3277", customerId: "K-11892", productType: "stroller", productName: "Vandra 3", subject: "Front wheel falls off while walking", openedOn: "2026-10-05", status: "waiting_for_parts", handler: "Freja Holm", purchasedOn: "2026-04-18",
            entries: [
                { at: "2026-10-05T19:27:00Z", type: "message_in", author: "Kirsten Petersen", text: "Hello, the left front wheel of our stroller has come off three times now, yesterday in the middle of a crossing. I click it in and after a few hundred metres it is loose again." },
                { at: "2026-10-06T08:33:00Z", type: "message_out", author: "Oliver Bech", text: "That should not happen, and I am glad nobody was hurt. Please do not use the stroller for now. Can you send us a photo of the wheel mount?" },
                { at: "2026-10-07T20:02:00Z", type: "message_in", author: "Kirsten Petersen", text: "Here is the photo. The little metal pin looks bent." },
                { at: "2026-10-08T11:15:00Z", type: "note", author: "Oliver Bech", text: "Pin is bent, same as in S-26-3102. Handing over to Freja, she collects these for the quality team." },
                { at: "2026-10-09T07:58:00Z", type: "message_out", author: "Freja Holm", text: "Thank you for the photo. The pin is faulty and you will get a new front axle under the warranty." },
                { at: "2026-11-19T13:40:00Z", type: "message_out", author: "Freja Holm", text: "The new front axles are late from our supplier. We expect them in the week of 14 December and will send yours the same day. If you need a stroller before that, we can lend you one from our shop in Aarhus." },
                { at: "2026-12-02T09:05:00Z", type: "note", author: "Freja Holm", text: "Supplier now says 16 December. Customer has not asked for a loan stroller yet." },
            ],
        },
        {
            id: "S-24-0932", customerId: "K-11892", productType: "cot", productName: "Nattely", subject: "Which mattress size fits", openedOn: "2024-03-12", status: "closed", handler: "Nikolaj Friis", purchasedOn: null,
            entries: [
                { at: "2024-03-12T14:36:00Z", type: "message_in", author: "Kirsten Petersen", text: "Which mattress fits the Nattely cot?" },
                { at: "2024-03-13T08:21:00Z", type: "message_out", author: "Nikolaj Friis", text: "60 x 120 cm, and no thicker than 12 cm." },
            ],
        },
        {
            id: "S-26-2210", customerId: "K-12750", productType: "stroller", productName: "Vandra 3", subject: "Rain cover for Vandra 3", openedOn: "2026-06-23", status: "closed", handler: "Nikolaj Friis", purchasedOn: "2026-06-20",
            entries: [
                { at: "2026-06-23T09:09:00Z", type: "message_in", author: "Mette Petersen", text: "Does the old rain cover fit the new model?" },
                { at: "2026-06-23T12:48:00Z", type: "message_out", author: "Nikolaj Friis", text: "Yes, the cover for Vandra 2 fits Vandra 3 as well." },
            ],
        },
        {
            id: "S-26-3102", customerId: "K-11570", productType: "stroller", productName: "Vandra 3", subject: "Front wheel comes off", openedOn: "2026-09-08", status: "closed", handler: "Freja Holm", purchasedOn: "2026-03-29",
            entries: [
                { at: "2026-09-08T16:55:00Z", type: "message_in", author: "Lone Pedersen", text: "The right front wheel keeps coming off." },
                { at: "2026-09-10T10:10:00Z", type: "message_out", author: "Freja Holm", text: "We have sent you a new front axle. Fitting it takes two minutes, the drawing is in the parcel." },
            ],
        },
        {
            id: "S-26-3365", customerId: "K-12903", productType: "stroller", productName: "Vandra 2", subject: "Wheel lost on holiday", openedOn: "2026-10-16", status: "closed", handler: "Oliver Bech", purchasedOn: "2023-07-14",
            entries: [
                { at: "2026-10-16T07:31:00Z", type: "message_in", author: "Hanne Poulsen", text: "The airline lost one of our wheels. Can I buy a single one?" },
                { at: "2026-10-16T11:26:00Z", type: "message_out", author: "Oliver Bech", text: "Yes, a single wheel is 149 kr. You can order it in our online shop under spare parts." },
            ],
        },
    ];
    const summary = ({ id, customerId, productType, productName, subject, openedOn, status, handler }) => ({ id, customerId, productType, productName, subject, openedOn, status, handler });

    return {
        searchCustomers({ lastName, city }) {
            return {
                customers: customers.filter(c =>
                    c.lastName.toLowerCase() === lastName.trim().toLowerCase() &&
                    (!city || c.city.toLowerCase().indexOf(city.trim().toLowerCase()) === 0)),
            };
        },
        listCases({ customerId }) {
            if (!customers.some(c => c.id === customerId)) throw new Error("Unknown customer " + customerId);
            const found = cases.filter(c => c.customerId === customerId).map(summary);
            return { cases: found.sort((a, b) => (a.openedOn < b.openedOn ? 1 : -1)) };
        },
        getCase({ caseId }) {
            const found = cases.find(c => c.id === caseId);
            if (!found) throw new Error("Unknown case " + caseId);
            return found;
        },
    };
}
