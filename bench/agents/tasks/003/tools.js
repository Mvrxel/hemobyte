(now) => {
    const rows = [
        ["Back garden redesign, Totnes", "Philippa Crane", "pippa.crane@example.com", "07700 900114", "quote_sent", 4850, [], "2026-04-14", "2026-06-02T09:20:00Z", null],
        ["Courtyard planting, Dartmouth", "Marcus Oyelaran", "m.oyelaran@example.net", "07700 900237", "won", 3200, ["planting"], "2026-04-20", "2026-10-12T14:05:00Z", null],
        ["Sloping lawn terraces, Kingsbridge", "Gwen Tapper", "tapperfamily@example.com", "01632 960118", "quote_sent", 11200, ["waiting-permit", "walls"], "2026-04-28", "2026-08-19T10:45:00Z", null],
        ["Front garden, Ashburton", "Leila Haddad", "leila.h@example.org", null, "lost", 1950, [], "2026-05-02", "2026-06-11T16:30:00Z", "Too expensive"],
        ["Pond and bog garden, South Brent", "Derek Pym", "derek.pym@example.com", "07700 900341", "quote_sent", 6400, ["water"], "2026-05-06", "2026-07-15T08:10:00Z", null],
        ["Roof terrace, Exeter", "Anneke Visser", "anneke@example.net", "07700 900402", "quote_sent", 7350, ["containers"], "2026-05-11", "2026-11-19T11:25:00Z", null],
        ["Rose border, Buckfastleigh", "Joan Littlejohn", null, "01632 960204", "quote_sent", 890, ["planting"], "2026-05-13", "2026-06-24T13:00:00Z", null],
        ["Kitchen garden, Dartington", "Tom Abery", "tom@example.org", "07700 900455", "won", 5100, ["veg"], "2026-05-19", "2026-09-30T09:40:00Z", null],
        ["Gravel drive and hedge, Ivybridge", "Sunil Mehta", "sunil.mehta@example.com", "07700 900467", "quote_sent", 3975, ["hedge"], "2026-05-22", "2026-08-04T17:15:00Z", null],
        ["Play area, Bovey Tracey primary", "Claire Nott", "office@example.org", "01632 960277", "site_visit", null, ["school"], "2026-05-27", "2026-09-17T15:20:00Z", null],
        ["Woodland path, Lustleigh", "Edmund Fairweather", "e.fairweather@example.com", null, "quote_sent", 2640, [], "2026-06-01", "2026-07-28T10:00:00Z", null],
        ["Sea-facing garden, Torcross", "Beth Lovell", "beth.lovell@example.net", "07700 900519", "quote_sent", 9800, ["coastal", "waiting-permit"], "2026-06-03", "2026-09-08T12:35:00Z", null],
        ["Patio and pergola, Newton Abbot", "Craig Dunmore", "craigd@example.com", "07700 900528", "quote_sent", 8125, ["patio"], "2026-06-08", "2026-11-26T09:05:00Z", null],
        ["Cottage garden, Moretonhampstead", "Ingrid Solberg", "ingrid.solberg@example.com", "07700 900533", "won", 4420, ["planting"], "2026-06-10", "2026-11-03T10:50:00Z", null],
        ["Rain garden, Teignmouth", "Paul Okonjo", "p.okonjo@example.org", "07700 900546", "quote_sent", 3150, ["water"], "2026-06-15", "2026-09-21T14:40:00Z", null],
        ["Memorial garden, St Mary's church", "Rev. Alison Gale", "stmarys@example.org", "01632 960315", "quote_sent", null, ["church"], "2026-06-17", "2026-08-26T11:10:00Z", null],
        ["Side passage, Plympton", "Yusuf Demir", "yusuf.demir@example.net", "07700 900562", "lost", 1200, [], "2026-06-22", "2026-07-20T08:55:00Z", "Doing it himself"],
        ["Hedge replacement, Modbury", "Rosalind Keane", "ros.keane@example.com", "07700 900571", "quote_sent", 1780, ["hedge"], "2026-06-25", "2026-10-05T16:20:00Z", null],
        ["Long border, Salcombe", "Hugo Pembury", "hugo@example.com", "07700 900588", "quote_sent", 5600, ["coastal", "planting"], "2026-06-30", "2026-08-12T09:30:00Z", null],
        ["Garden for a barn conversion, Harberton", "Nia Prosser", "nia.prosser@example.com", "07700 900594", "quote_sent", 14300, ["waiting-permit"], "2026-07-02", "2026-10-22T13:45:00Z", null],
        ["Balcony boxes, Plymouth", "Kit Sanderson", "kit.s@example.net", null, "quote_sent", 420, ["containers"], "2026-07-06", "2026-07-31T18:05:00Z", null],
        ["Lawn to meadow, Diptford", "Graham Yeo", "graham.yeo@example.com", "01632 960342", "won", 2100, ["meadow"], "2026-07-09", "2026-11-10T08:30:00Z", null],
        ["Fern corner, Holne", "Maureen Tozer", null, "01632 960355", "quote_sent", 760, ["planting"], "2026-07-14", "2026-09-02T10:15:00Z", null],
        ["Café garden, Totnes", "Ravi Bhandari", "hello@example.net", "07700 900613", "quote_sent", 6950, ["business", "patio"], "2026-07-17", "2026-11-05T15:00:00Z", null],
        ["Dry stone wall and steps, Widecombe", "Ellen Sharland", "ellen.sharland@example.com", "07700 900622", "quote_sent", 12450, ["walls"], "2026-07-21", "2026-10-30T09:50:00Z", null],
        ["Orchard, Staverton", "Will Heard", "will.heard@example.org", "07700 900634", "site_visit", null, ["trees"], "2026-07-24", "2026-10-14T12:00:00Z", null],
        ["Small town garden, Exmouth", "Fatima Rahal", "fatima.rahal@example.com", "07700 900645", "quote_sent", 2890, [], "2026-07-30", "2026-09-29T17:25:00Z", null],
        ["Care home courtyard, Paignton", "Lynne Bickford", "manager@example.com", "01632 960388", "quote_sent", 8700, ["business"], "2026-08-04", "2026-11-02T10:30:00Z", null],
        ["Bamboo removal, Honiton", "Steve Marrow", "steve.marrow@example.net", "07700 900657", "lost", 1650, [], "2026-08-07", "2026-09-01T14:10:00Z", "Went with someone else"],
        ["Shade planting, Chagford", "Dorothea Lynn", "dorothea@example.org", "07700 900668", "quote_sent", 1340, ["planting"], "2026-08-11", "2026-10-19T11:35:00Z", null],
        ["Swimming pond, Loddiswell", "Oliver Trace", "oliver.trace@example.com", "07700 900679", "quote_sent", 27500, ["water", "waiting-permit"], "2026-08-18", "2026-10-08T16:00:00Z", null],
        ["Garden room surround, Topsham", "Meera Anand", "meera.anand@example.com", "07700 900683", "won", 3880, ["patio"], "2026-08-21", "2026-12-01T09:15:00Z", null],
        ["Allotment-style beds, Dawlish", "Peter Quick", "pquick@example.net", null, "quote_sent", 1125, ["veg"], "2026-08-26", "2026-10-13T08:45:00Z", null],
        ["Driveway edging, Kingsteignton", "Shona Baird", "shona.baird@example.com", "07700 900702", "quote_sent", 1495, [], "2026-09-02", "2026-11-12T13:20:00Z", null],
        ["Japanese maple garden, Budleigh", "Kenji Arai", "kenji.arai@example.com", "07700 900715", "quote_sent", 5230, ["trees"], "2026-09-08", "2026-11-24T10:40:00Z", null],
        ["Paddock hedge, Rattery", "Tamsin Hext", "tamsin@example.org", "07700 900726", "quote_sent", 3460, ["hedge"], "2026-09-15", "2026-10-27T15:55:00Z", null],
        ["Wheelchair-friendly paths, Brixham", "Colin Westaway", "c.westaway@example.com", "07700 900738", "site_visit", null, ["patio"], "2026-09-28", "2026-11-17T09:00:00Z", null],
        ["Winter garden, Stoke Gabriel", "Harriet Moon", "harriet.moon@example.net", "07700 900744", "quote_sent", 2275, ["planting"], "2026-10-06", "2026-12-03T14:30:00Z", null],
        ["New-build garden, Cranbrook", "Aaron Pike", "aaron.pike@example.com", "07700 900759", "quote_sent", 4100, [], "2026-10-13", "2026-11-20T16:45:00Z", null],
        ["Fruit trees, Denbury", "Sally Ware", null, "07700 900761", "inquiry", null, ["trees"], "2026-10-20", "2026-10-20T19:10:00Z", null],
        ["Pub beer garden, Slapton", "Jack Norrish", "landlord@example.org", "01632 960421", "inquiry", null, ["business"], "2026-11-09", "2026-11-30T11:50:00Z", null],
        ["Herb spiral, Ugborough", "Lotte Brandt", "lotte.brandt@example.com", null, "inquiry", null, ["veg"], "2026-12-04", "2026-12-04T20:15:00Z", null],
    ];
    const stages = ["inquiry", "site_visit", "quote_sent", "won", "lost"];
    const deals = rows.map((r, i) => ({
        id: "deal_" + (4107 + i * 13),
        title: r[0],
        contact: { name: r[1], email: r[2], phone: r[3] },
        stage: r[4],
        value: r[5],
        tags: r[6],
        createdOn: r[7],
        lastContactAt: r[8],
        lostReason: r[9],
    }));
    const notes = [];
    let changes = 0;

    function busy() {
        changes++;
        if (changes % 7 === 3) throw new Error("Service busy, please try again");
    }

    function get(id) {
        const deal = deals.find(d => d.id === id);
        if (!deal) throw new Error("Deal not found: " + id);
        return deal;
    }

    return {
        listDeals({ stage, cursor }) {
            let start = 0;
            if (cursor) {
                start = deals.findIndex(d => "after_" + d.id === cursor) + 1;
                if (start === 0) throw new Error("Unknown cursor: " + cursor);
            }
            const matches = d => !stage || d.stage === stage;
            const rest = deals.slice(start).filter(matches);
            const page = rest.slice(0, 20);
            return {
                deals: page.map(d => ({ ...d })),
                nextCursor: rest.length > 20 ? "after_" + page[19].id : null,
                totalCount: deals.filter(matches).length,
            };
        },
        updateDeal({ id, title, stage, value, tags, lostReason }) {
            busy();
            const deal = get(id);
            if (stage !== undefined && stages.indexOf(stage) < 0) throw new Error("Unknown stage: " + stage);
            if (stage === "lost" && !lostReason) throw new Error("lostReason is required when stage is lost");
            if (title !== undefined) deal.title = title;
            if (stage !== undefined) deal.stage = stage;
            if (value !== undefined) deal.value = value;
            if (tags !== undefined) deal.tags = tags;
            if (lostReason !== undefined) deal.lostReason = lostReason;
            return { ...deal };
        },
        addNote({ dealId, text }) {
            busy();
            get(dealId);
            const note = { id: "note_" + (901 + notes.length), dealId, text };
            notes.push(note);
            return { ...note };
        },
    };
}
