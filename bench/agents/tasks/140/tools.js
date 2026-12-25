(now) => {
    const product = (id, name, category, pricePence, stock, published, addedAt, slug, descriptionHtml) => ({
        id, name, category, pricePence, descriptionHtml,
        url: "https://shop.northgatemaritime.example/products/" + slug,
        stock, published, addedAt,
    });
    const products = [
        product("5127", "Harbour Lights Tea Towel", "home", 1100, 140, true, "2026-11-23T10:15:00Z", "harbour-lights-tea-towel",
            "<p>Pure cotton tea towel with the lights of Northgate harbour at dusk. Printed in Dundee and machine washable at 40 °C.</p>"),
        product("5126", "Brass Ship's Bell, Small", "home", 3450, 18, true, "2026-11-20T14:02:00Z", "brass-ships-bell-small",
            "<p>A polished brass bell like the ones that marked the watches on board. Height 9.5 cm, with a plaited lanyard.</p>"),
        product("5125", "Captain's Log Notebook", "stationery", 950, 200, false, "2026-11-20T11:38:00Z", "captains-log-notebook",
            "<p>TEXT TO FOLLOW</p>"),
        product("5124", "Lighthouse Enamel Mug", "home", 1295, 0, true, "2026-11-18T09:20:00Z", "lighthouse-enamel-mug",
            "<p>Sturdy enamel mug with the five lighthouses of our coast. Holds 350 ml. Not suitable for microwaves.</p>"),
        product("5123", "The Herring Years", "books", 2499, 63, true, "2026-11-17T13:45:00Z", "the-herring-years",
            "<p><strong>The story of the women who followed the herring fleet from Shetland to Great Yarmouth.</strong> 256 pages with 140 photographs from the museum's archive, many of them never published before.</p>"),
        product("5122", "Salt & Pepper Buoys", "home", 1650, 41, true, "2026-11-16T10:30:00Z", "salt-pepper-buoys",
            "<p>A red and a green buoy for salt &amp; pepper, hand-painted in stoneware. Dishwasher safe.</p>"),
        product("5121", "Rope Doorstop, Navy", "home", 2200, 9, true, "2026-11-13T15:30:00Z", "rope-doorstop-navy",
            "<p>Heavy doorstop, hand-knotted by the volunteers of our rigging workshop.</p><p>Weighs about 1.4 kg. Each one is slightly different.</p>"),
        product("5120", "Wall Calendar 2027: Ships of the North Sea", "prints", 1399, 320, true, "2026-11-13T09:05:00Z", "wall-calendar-2027-ships-of-the-north-sea",
            "<p>Twelve paintings from our collection, from sailing trawlers to the last steam drifters. A3 when open, with UK bank holidays.</p>"),
        product("5119", "Knot-Tying Kit", "toys", 1475, 77, true, "2026-11-10T12:10:00Z", "knot-tying-kit",
            "<p>Two ropes, a cleat and a booklet with twenty knots. For ages 8 and up.</p>"),
        product("5118", "Signal Flags Bunting", "home", 1850, 26, true, "2026-11-06T09:50:00Z", "signal-flags-bunting",
            "<p>Three metres of cotton bunting with the international signal flags. The flags spell out WELCOME ABOARD.</p>"),
        product("5117", "Christmas Cards: Snow on the Quay", "stationery", 699, 510, true, "2026-10-29T10:00:00Z", "christmas-cards-snow-on-the-quay",
            "<p>Ten cards with envelopes, after a watercolour from 1911. Blank inside.</p>"),
        product("5116", "Fisherman's Jumper, Cream", "clothing", 8900, 12, true, "2026-10-27T15:25:00Z", "fishermans-jumper-cream",
            "<p>Knitted from Shetland wool to a pattern in our collection. Sizes S to XL.</p>"),
        product("5115", "Wooden Tugboat", "toys", 1995, 34, true, "2026-10-22T08:40:00Z", "wooden-tugboat",
            "<p>A little tug that floats. Made of beech and painted with water-based colours.</p>"),
        product("5114", "Tide Table Poster 2027", "prints", 1200, 95, true, "2026-10-15T11:11:00Z", "tide-table-poster-2027",
            "<p>High and low water in Northgate for every day of 2027. Size 50 x 70 cm, delivered in a tube.</p>"),
        product("5113", "Sea Salt Fudge", "home", 550, 0, true, "2026-10-08T13:00:00Z", "sea-salt-fudge",
            "<p>Butter fudge with a pinch of sea salt. 170 g in a gift box.</p>"),
        product("5112", "Pocket Compass", "toys", 1050, 58, true, "2026-10-01T09:30:00Z", "pocket-compass",
            "<p>A working compass in a tin case. Diameter 4.5 cm.</p>"),
        product("5111", "Building the Trawlers", "books", 1850, 21, true, "2026-09-24T14:20:00Z", "building-the-trawlers",
            "<p>How a small yard on the Tay built more than 300 fishing boats. 192 pages, paperback.</p>"),
    ];
    const issues = [
        { id: "nl-64", subject: "Christmas at the museum", status: "scheduled", scheduledFor: "2026-11-26T10:00:00Z", sentAt: null, recipients: null },
        { id: "nl-63", subject: "Storm stories and a night in the engine room", status: "sent", scheduledFor: "2026-11-12T10:00:00Z", sentAt: "2026-11-12T10:00:21Z", recipients: 18422 },
        { id: "nl-62", subject: "Half-term on the quayside", status: "sent", scheduledFor: "2026-10-29T10:00:00Z", sentAt: "2026-10-29T10:00:18Z", recipients: 18310 },
        { id: "nl-61", subject: "Meet our new curator", status: "sent", scheduledFor: "2026-10-15T09:00:00Z", sentAt: "2026-10-15T09:00:25Z", recipients: 18197 },
        { id: "nl-60", subject: "Autumn programme", status: "sent", scheduledFor: "2026-10-01T09:00:00Z", sentAt: "2026-10-01T09:00:19Z", recipients: 18054 },
    ];
    const drafts = [];
    return {
        listNewsletterIssues({ status }) {
            return issues.filter(i => !status || i.status === status);
        },
        listShopProducts({ category, page = 1 }) {
            const found = products.filter(p => !category || p.category === category);
            return { products: found.slice((page - 1) * 12, page * 12), nextPage: page * 12 < found.length ? page + 1 : null };
        },
        saveDraft({ title, text }) {
            if (!title) throw new Error("A draft needs a title");
            if (!text) throw new Error("A draft needs a text");
            const draft = { draftId: "draft-" + (311 + drafts.length), title, characters: text.length };
            drafts.push({ ...draft, text });
            return draft;
        },
    };
}
