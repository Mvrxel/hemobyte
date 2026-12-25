(now) => {
    const gigs = [
        ["2026-08-29", "Lakeside Stage", "Kendal", "14:00", "15:00", "onSale", 450, "Festival, 40 minute set"],
        ["2026-09-11", "The Old Fire Station", "Carlisle", "19:30", "20:00", "soldOut", 380, null],
        ["2026-09-18", "The Trades Club", "Hebden Bridge", "19:30", "20:15", "onSale", 400, null],
        ["2026-09-26", "Cecil Sharp House", "London", "19:00", "19:45", "soldOut", 600, "Load in from 4 pm, no parking"],
        ["2026-10-01", "The Greystones", "Sheffield", "19:30", "20:00", "onSale", null, null],
        ["2026-10-09", "Band on the Wall", "Manchester", "19:00", "20:00", "cancelled", 500, "Venue closed for repairs"],
        ["2026-10-10", "Bishop's Castle Town Hall", "Bishop's Castle", "19:30", "20:00", "onSale", 350, null],
        ["2026-10-24", "The Met", "Bury", "19:30", "20:00", "onSale", 420, null],
        ["2026-11-01", "Alnwick Playhouse", "Alnwick", "14:30", "15:00", "onSale", null, "Sunday matinee"],
        ["2026-11-06", "The Cumberland Arms", "Newcastle", "20:00", "20:30", "soldOut", null, null],
        ["2026-11-14", "Settle Victoria Hall", "Settle", "19:00", "19:30", "onSale", 375, null],
        ["2026-11-28", "The Live Room", "Saltaire", "19:30", "20:00", "onSale", 400, "Support: Ada Finch"],
        ["2026-12-05", "The Glad Cafe", "Glasgow", "19:30", "20:00", "onSale", 450, null],
        ["2026-12-19", "The Trades Club", "Hebden Bridge", "19:30", "20:15", "onSale", 400, "Christmas special"],
    ].map((g, i) => ({
        id: "gig_" + (118 + i),
        date: g[0],
        venue: g[1],
        town: g[2],
        doorsAt: g[3],
        startsAt: g[4],
        status: g[5],
        ticketUrl: "https://tickets.example.com/copper-larks/" + (70331 + i * 46),
        fee: g[6],
        notes: g[7],
    }));
    const posts = [];
    return {
        listGigs({ from, to }) {
            return { gigs: gigs.filter(g => (!from || g.date >= from) && (!to || g.date <= to)) };
        },
        createPost({ channels, text, publishAt }) {
            if (!channels || channels.length === 0) throw new Error("Choose at least one channel");
            if (channels.some(c => c !== "facebook" && c !== "instagram")) throw new Error("Unknown channel");
            if (!text) throw new Error("The text is empty");
            if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(publishAt)) throw new Error("publishAt must look like 2026-09-14T18:00");
            const post = { id: "post_" + (9001 + posts.length), channels, text, publishAt, status: "scheduled" };
            posts.push(post);
            return post;
        },
    };
}
