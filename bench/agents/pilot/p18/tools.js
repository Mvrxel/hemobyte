(now) => {
    const campaigns = [
        { id: "cmp_31", name: "Hannover Messe 2026", type: "trade_fair", startDate: "2026-04-20", endDate: "2026-04-24" },
        { id: "cmp_29", name: "Webinar: Compressed air without waste", type: "webinar", startDate: "2026-02-12", endDate: "2026-02-12" },
        { id: "cmp_27", name: "Spare parts catalogue 2026", type: "mailing", startDate: "2026-01-08", endDate: "2026-01-08" },
        { id: "cmp_18", name: "Hannover Messe 2025", type: "trade_fair", startDate: "2025-03-31", endDate: "2025-04-04" },
    ];

    const contacts = [
        ["Gerd", "Matthies", "Matthies Anlagenbau", "Managing director", "g.matthies@matthies-anlagen.example", "+4951215550144", "Wants the new price list every January.", "cmp_18", "Daniel Roth", "2025-04-01T10:12:00Z"],
        ["Ulrike", "Behn", "Behn Kunststoffe", "Purchasing", "behn@behn-kunststoffe.example", null, null, "cmp_18", "Eva Lorenz", "2025-04-02T14:40:00Z"],
        ["Rainer", "Tiedemann", "Hafenwerk Bremen", null, null, "+494215550171", "Prefers a call in the morning.", "cmp_18", "Daniel Roth", "2025-04-03T09:05:00Z"],
        ["Carolin", "Stark", "Stark Lebensmittel", "Plant manager", "c.stark@stark-lebensmittel.example", null, "Asked about oil-free compressors.", "cmp_29", "Eva Lorenz", "2026-02-12T15:30:00Z"],
        ["Bernd", "Kessler", "Holzwerk Kessler", "Owner", "info@holzwerk-kessler.example", "+495615550128", null, "cmp_29", "Daniel Roth", "2026-02-12T15:31:00Z"],
        ["Sabine", "Krüger", "Krüger Fördertechnik GmbH", "Head of purchasing", null, null, "Interested in the small conveyor line, wants a quote in May. s.krueger@krueger-foerdertechnik.example, Tel. 0511 / 47 39 20-15", "cmp_31", "Daniel Roth", "2026-04-20T09:48:00Z"],
        ["Thomas", "Brandl", "Brandl Metallbau", "Owner", null, null, "Mobile 0171 5550182. Mail: thomas.brandl@brandl-metallbau.example. Call after 3 pm only.", "cmp_31", "Eva Lorenz", "2026-04-20T13:22:00Z"],
        ["Ayşe", "Yıldız", "Nordlicht Verpackungen", "Production manager", null, null, "ayse.yildiz@nordlicht-verpackung.example / +49 (0)40 6688 1290 - budget approx. 45,000 EUR, decision by 30.06.2026", "cmp_31", "Eva Lorenz", "2026-04-21T08:35:00Z"],
        ["Jürgen", "Pohl", "Stadtwerke Celle", null, null, null, "Took a brochure, didn't want to give an email. Office 05141 98 77 30", "cmp_31", "Daniel Roth", "2026-04-21T10:17:00Z"],
        ["Lena", "Hoffmann", "Agrotech Weser", "Engineer", null, null, "Met with Daniel on Tuesday.\nlena.hoffmann@agrotech-weser.example, 0049 421 330 7745", "cmp_31", "Daniel Roth", "2026-04-21T15:51:00Z"],
        ["Marta", "Nowicka", "Elbe Logistik", "Warehouse manager", null, null, "Please only by mail: m.nowicka@elbe-logistik.example. Runs 3 warehouses, 120 staff.", "cmp_31", "Eva Lorenz", "2026-04-22T09:26:00Z"],
        ["Stefan", "Reuter", "Reuter & Söhne KG", "Managing director", null, null, "Business card: Stefan Reuter, Reuter & Söhne KG, Industriestr. 14, 38112 Braunschweig, Tel +49 531 2204-118, Fax +49 531 2204-119, reuter@reuter-soehne.example", "cmp_31", "Daniel Roth", "2026-04-22T11:03:00Z"],
        ["Klaus", "Everding", "Everding Pharma", "Member of the board", null, null, "Wants to talk to our CEO about a cooperation, will get in touch himself.", "cmp_31", "Eva Lorenz", "2026-04-22T16:44:00Z"],
        ["Petra", "Lang", "Lang Druckluft", "Service manager", null, null, "0160-5550 9341, petra.lang@lang-druckluft.example. Has a P-200 from 2019, needs spare parts!", "cmp_31", "Daniel Roth", "2026-04-23T10:09:00Z"],
        ["Nina", "Schäfer", "Schäfer Textil", null, null, null, null, "cmp_31", "Eva Lorenz", "2026-04-23T14:30:00Z"],
        ["Olaf", "Winter", "Winter Kältetechnik", "Technician", null, null, "E-Mail O.Winter@winter-kaelte.example; phone: 0221/5557610", "cmp_31", "Eva Lorenz", "2026-04-24T09:57:00Z"],
    ].map(([firstName, lastName, company, jobTitle, email, phone, notes, campaignId, owner, createdAt], index) => ({
        id: "con_" + (8840 + index), firstName, lastName, company, jobTitle, email, phone, notes, campaignId, owner, createdAt,
    }));

    return {
        listCampaigns({ type } = {}) {
            return { campaigns: campaigns.filter(c => !type || c.type === type) };
        },
        listContacts({ campaignId, owner } = {}) {
            return { contacts: contacts.filter(c => (!campaignId || c.campaignId === campaignId) && (!owner || c.owner === owner)) };
        },
    };
}
