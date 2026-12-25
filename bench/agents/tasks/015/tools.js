(now) => {
    const events = [
        { id: "evt_1c07", title: "Housewarming drinks", startsAt: "2024-10-12T18:00:00+01:00", endsAt: "2024-10-12T22:00:00+01:00", venue: "Home", status: "sent" },
        { id: "evt_2f41", title: "Nora's 6th birthday", startsAt: "2025-06-14T14:00:00+01:00", endsAt: "2025-06-14T16:30:00+01:00", venue: "Windmill Hill City Farm", status: "sent" },
        { id: "evt_3a90", title: "Halloween tea", startsAt: "2025-10-31T16:30:00+00:00", endsAt: "2025-10-31T18:30:00+00:00", venue: "Home", status: "cancelled" },
        { id: "evt_4d18", title: "Nora turns 7!", startsAt: "2026-06-13T14:00:00+01:00", endsAt: "2026-06-13T17:00:00+01:00", venue: "Home, in the garden", status: "sent" },
        { id: "evt_5b63", title: "Dad's 70th", startsAt: "2026-09-05T12:30:00+01:00", endsAt: "2026-09-05T17:00:00+01:00", venue: "The Pump House", status: "draft" }
    ];

    const guest = (id, eventId, childName, parentEmail, reply, dietaryNeeds, comment, repliedAt) =>
        ({ id, eventId, childName, parentEmail, reply, dietaryNeeds, comment, repliedAt });
    const guests = [
        guest("gst_201", "evt_2f41", "Oscar Whitlock", "hannah.whitlock@gmail.com", "yes", ["nut allergy"], null, "2025-05-30T19:12:00Z"),
        guest("gst_202", "evt_2f41", "Max Turner", "claire.turner@btinternet.com", "yes", ["nut allergy"], null, "2025-05-31T08:40:00Z"),
        guest("gst_203", "evt_2f41", "Lily Carter", "dan.carter81@gmail.com", "yes", [], null, "2025-06-01T17:03:00Z"),
        guest("gst_204", "evt_2f41", "Ella Price", "gwen.price@outlook.com", "no", [], "Away that weekend, sorry!", "2025-06-02T20:31:00Z"),
        guest("gst_301", "evt_4d18", "Oscar Whitlock", "hannah.whitlock@gmail.com", "yes", ["nut allergy"], "He carries an EpiPen, I'll hand it over at the door.", "2026-05-27T18:22:00Z"),
        guest("gst_302", "evt_4d18", "Lily Carter", "dan.carter81@gmail.com", "yes", [], null, "2026-05-27T19:05:00Z"),
        guest("gst_303", "evt_4d18", "Amira Hussain", "s.hussain@outlook.com", "yes", ["halal"], null, "2026-05-28T07:48:00Z"),
        guest("gst_304", "evt_4d18", "Max Turner", "claire.turner@btinternet.com", "no", ["nut allergy"], "So sorry, we're at a wedding in Leeds.", "2026-05-28T12:10:00Z"),
        guest("gst_305", "evt_4d18", "Freya Lindqvist", "johan@lindqvistdesign.co.uk", "yes", ["vegetarian", "egg allergy"], "Baked egg in cakes is fine, just no mayonnaise or omelette.", "2026-05-29T20:17:00Z"),
        guest("gst_306", "evt_4d18", "Ben Ashworth", "ruth.ashworth@gmail.com", "yes", [], "Can't wait!", "2026-05-30T09:33:00Z"),
        guest("gst_307", "evt_4d18", "Isla Kerr", "fiona.kerr@gmail.com", "yes", ["gluten-free"], "Isla is coeliac, Rory eats everything.", "2026-05-31T18:55:00Z"),
        guest("gst_308", "evt_4d18", "Rory Kerr", "fiona.kerr@gmail.com", "yes", [], null, "2026-05-31T18:55:00Z"),
        guest("gst_309", "evt_4d18", "Ella Price", "gwen.price@outlook.com", "maybe", ["vegan"], "Will let you know on Friday.", "2026-06-02T21:09:00Z"),
        guest("gst_310", "evt_4d18", "Theo Barnes", "nick_barnes@yahoo.co.uk", "yes", ["other"], "Allergic to kiwi and strawberries.", "2026-06-03T16:41:00Z"),
        guest("gst_311", "evt_4d18", "Jude O'Connell", "siobhan.oconnell@gmail.com", null, [], null, null),
        guest("gst_312", "evt_4d18", "Poppy Reid", "tasha.reid@icloud.com", "yes", [], "Might be 20 minutes late, swimming lesson.", "2026-06-05T11:26:00Z"),
        guest("gst_313", "evt_4d18", "Kofi Mensah", "abena.mensah@nhs.net", "yes", ["milk allergy"], null, "2026-06-07T19:50:00Z"),
        guest("gst_314", "evt_4d18", "Sienna Walsh", "mark.walsh@walshroofing.co.uk", null, [], null, null),
        guest("gst_315", "evt_4d18", "Zara Novak", "petra.novak@gmail.com", "yes", [], null, "2026-06-10T06:58:00Z")
    ];

    const contact = (id, name, emails, phones, address, note) =>
        ({ id, name, emails, phones: phones.map(p => ({ label: p[0], number: p[1] })), address, note });
    const contacts = [
        contact("con_01", "Abena Mensah", ["abena.mensah@nhs.net"], [["work", "0117 496 0412"], ["mobile", "07700 900731"]], null, "Kofi's mum"),
        contact("con_02", "Alan (boiler)", [], [["mobile", "07700 900015"]], null, "Annual service in October"),
        contact("con_03", "Auntie Jean", ["jean.pollard@talktalk.net"], [["home", "01632 960148"]], "4 Orchard Close, Hexham", null),
        contact("con_04", "Bedminster Vets", ["reception@bedminstervets.example"], [["work", "0117 496 0220"]], "81 North Street, Bristol", null),
        contact("con_05", "Claire Turner", ["claire.turner@btinternet.com"], [["mobile", "07700 900264"]], null, "Max's mum"),
        contact("con_06", "Dad", ["peter.hale@talktalk.net"], [["home", "0117 496 0107"], ["mobile", "07700 900002"]], "17 Coronation Road, Bristol", null),
        contact("con_07", "Dan Carter", ["dan.carter81@gmail.com"], [["mobile", "07700 900377"]], null, "Lily's dad"),
        contact("con_08", "Dentist, Southville", [], [["work", "0117 496 0333"]], null, null),
        contact("con_09", "Emma Sorrell", ["emma.sorrell@gmail.com"], [["mobile", "07700 900419"]], null, "Book group"),
        contact("con_10", "Fiona Kerr", ["fiona.kerr@gmail.com"], [["mobile", "07700 900582"], ["home", "0117 496 0645"]], "22 Greville Road, Bristol", "Isla and Rory's mum"),
        contact("con_11", "Gareth Price", ["gareth.price@gmail.com"], [["mobile", "07700 900640"]], null, null),
        contact("con_12", "Gwen Price", ["gwen.price@outlook.com"], [["mobile", "07700 900641"]], null, "Ella's mum"),
        contact("con_13", "Hannah Whitlock", ["h.whitlock@bristolmuseums.example", "hannah.whitlock@gmail.com"], [["mobile", "07700 900118"], ["work", "0117 496 0871"]], null, "Oscar's mum"),
        contact("con_14", "Jo from Pilates", [], [["mobile", "07700 900556"]], null, null),
        contact("con_15", "Johan Lindqvist", ["johan@lindqvistdesign.co.uk"], [["mobile", "07700 900293"]], "9 Stackpool Road, Bristol", "Freya's dad"),
        contact("con_16", "Kate Hale", ["kate.hale@outlook.com"], [["mobile", "07700 900003"]], null, "Sister"),
        contact("con_17", "Luckwell Primary office", ["office@luckwell.example"], [["work", "0117 496 0500"]], "Luckwell Road, Bristol", null),
        contact("con_18", "Mark Walsh", ["mark.walsh@walshroofing.co.uk"], [["mobile", "07700 900815"], ["work", "0117 496 0816"]], null, "Sienna's dad"),
        contact("con_19", "Mrs Adeyemi", ["r.adeyemi@luckwell.example"], [], null, "Nora's teacher"),
        contact("con_20", "Mum", ["liz.hale@talktalk.net"], [["home", "0117 496 0107"], ["mobile", "07700 900001"]], "17 Coronation Road, Bristol", null),
        contact("con_21", "Nick Barnes", ["nick_barnes@yahoo.co.uk"], [["home", "0117 496 0729"]], "5 Beauley Road, Bristol", "Theo's dad"),
        contact("con_22", "Petra Novak", ["petra.novak@gmail.com"], [["mobile", "07700 900968"]], null, "Zara's mum"),
        contact("con_23", "Pizza Bianchi", [], [["work", "0117 496 0940"]], null, null),
        contact("con_24", "Rob Hale", ["rob@halecarpentry.example"], [["mobile", "07700 900004"]], null, null),
        contact("con_25", "Ruth Ashworth", ["ruth.ashworth@gmail.com"], [["mobile", "07700 900472"]], null, "Ben's mum"),
        contact("con_26", "Samira Hussain", ["s.hussain@outlook.com", "samira@hussainlaw.example"], [["work", "0117 496 0188"], ["mobile", "07700 900856"]], null, "Amira's mum"),
        contact("con_27", "Siobhan O'Connell", ["siobhan.oconnell@gmail.com"], [["mobile", "07700 900325"]], null, "Jude's mum"),
        contact("con_28", "Surgery, Gaywood House", [], [["work", "0117 496 0600"]], null, "Repeat prescriptions before 11"),
        contact("con_29", "Tasha Reid", ["tasha.reid@icloud.com"], [["mobile", "07700 900147"]], null, "Poppy's mum"),
        contact("con_30", "Will Turner", ["will.turner@btinternet.com"], [["mobile", "07700 900265"]], null, null)
    ];

    return {
        listEvents({ from, to } = {}) {
            return {
                events: events.filter(e => (!from || e.startsAt.slice(0, 10) >= from) && (!to || e.startsAt.slice(0, 10) <= to))
            };
        },
        listGuests({ eventId }) {
            if (!events.some(e => e.id === eventId)) throw new Error("Event not found: " + eventId);
            return { guests: guests.filter(g => g.eventId === eventId) };
        },
        listContacts({ query, page = 1 } = {}) {
            const q = (query || "").toLowerCase();
            const found = contacts.filter(c =>
                c.name.toLowerCase().indexOf(q) >= 0 ||
                c.emails.some(e => e.indexOf(q) >= 0) ||
                c.phones.some(p => p.number.indexOf(q) >= 0));
            return {
                contacts: found.slice((page - 1) * 20, page * 20),
                total: found.length,
                nextPage: page * 20 < found.length ? page + 1 : null
            };
        }
    };
}
