(now) => {
    const OLD = "GTM-5KD82M";
    const NEW = "GTM-WQ4T9L";
    const base = "https://www.eastmere.example";
    const crawls = [
        { id: "crawl_0311", site: "www.eastmere.example", startedAt: "2026-03-11T01:00:04Z", finishedAt: "2026-03-11T02:17:40Z", status: "finished", pageCount: 0 },
        { id: "crawl_0310m", site: "museum.eastmere.example", startedAt: "2026-03-10T01:00:03Z", finishedAt: "2026-03-10T01:09:12Z", status: "finished", pageCount: 3 },
        { id: "crawl_0304", site: "www.eastmere.example", startedAt: "2026-03-04T01:00:05Z", finishedAt: null, status: "failed", pageCount: 71 },
        { id: "crawl_0225", site: "www.eastmere.example", startedAt: "2026-02-25T01:00:02Z", finishedAt: "2026-02-25T02:20:31Z", status: "finished", pageCount: 229 },
    ];
    const sections = [
        ["housing", "Housing Services", ["apply-for-council-housing", "housing-benefit", "repairs", "homelessness-advice", "rent-payments", "swap-your-home", "tenancy-fraud", "sheltered-housing"]],
        ["waste", "Waste and Recycling", ["collection-days", "bulky-items", "recycling-centres", "garden-waste", "missed-collection", "order-a-bin", "fly-tipping", "clinical-waste", "compost-bins"]],
        ["parking", "Parking and Roads", ["resident-permits", "visitor-permits", "pay-a-fine", "challenge-a-fine", "car-parks", "blue-badge", "report-a-pothole", "street-lights", "cycle-routes"]],
        ["schools", "Education", ["admissions", "term-dates", "school-meals", "transport", "special-needs", "governors", "holiday-clubs", "adult-learning"]],
        ["planning", "Planning and Building", ["search-applications", "apply", "building-control", "conservation-areas", "listed-buildings", "local-plan", "tree-preservation", "enforcement"]],
        ["council-tax", "Revenues", ["pay", "bands", "discounts", "moving-home", "appeals", "direct-debit", "arrears"]],
        ["libraries", "Libraries and Culture", ["opening-hours", "join", "renew-online", "e-books", "reading-groups", "room-hire", "local-history", "mobile-library"]],
        ["leisure", "Libraries and Culture", ["swimming-pools", "gyms", "parks", "playgrounds", "allotments", "grants-for-clubs"]],
        ["business", "Economic Development", ["licences", "business-rates", "start-up-advice", "tenders", "market-stalls", "food-hygiene", "town-centre-fund"]],
        ["births-deaths", "Registry Office", ["register-a-birth", "register-a-death", "marriages", "citizenship", "copy-certificates", "ceremony-rooms"]],
        ["council", "Democratic Services", ["councillors", "meetings", "elections", "register-to-vote", "petitions", "budget", "data-protection", "accessibility", "jobs"]],
    ];
    const themes = ["road-works-update", "budget-consultation", "new-play-area", "volunteer-awards", "flood-warning", "library-events", "market-dates", "recycling-figures", "mayor-visit", "job-fair"];
    // Pages that kept the old container
    const oldOnly = ["/housing/repairs", "/housing/swap-your-home", "/waste/bulky-items", "/waste/order-a-bin", "/waste/missed-collection", "/parking/pay-a-fine", "/parking/challenge-a-fine", "/planning/search-applications", "/libraries/renew-online", "/libraries/room-hire", "/births-deaths/ceremony-rooms", "/council/petitions"];
    const both = ["/", "/housing/rent-payments", "/council-tax/pay", "/council-tax/direct-debit", "/leisure/swimming-pools", "/news/2025-11/market-dates", "/news/2025-12/budget-consultation"];

    const two = n => (n < 10 ? "0" : "") + n;
    const titleOf = slug => {
        const t = slug.split("-").join(" ");
        return t.slice(0, 1).toUpperCase() + t.slice(1);
    };
    const pages = [];
    const add = (path, title, statusCode, template, department, lastModified, tagContainers) => {
        pages.push({ url: base + path, title, statusCode, template, department, lastModified, tagContainers, loadTimeMs: 380 + ((pages.length * 173) % 1450) });
    };
    const containers = path => (oldOnly.indexOf(path) >= 0 ? [OLD] : both.indexOf(path) >= 0 ? [OLD, NEW] : [NEW]);

    add("/", "Eastmere City Council", 200, "home", "Communications", "2026-03-09T14:22:00Z", containers("/"));
    sections.forEach(([section, department, slugs], s) => {
        add("/" + section, titleOf(section), 200, "section", department, "2026-01-" + two(12 + s) + "T09:00:00Z", containers("/" + section));
        slugs.forEach((slug, i) => {
            const path = "/" + section + "/" + slug;
            add(path, titleOf(slug), 200, (s + i) % 4 === 0 ? "form" : "article", department, "2025-" + two(1 + ((s * 5 + i * 3) % 12)) + "-" + two(1 + ((s * 7 + i * 11) % 28)) + "T10:30:00Z", containers(path));
        });
    });
    for (let m = 1; m <= 14; m++) {
        const month = m <= 12 ? "2025-" + two(m) : "2026-" + two(m - 12);
        for (let k = 0; k < 8; k++) {
            const slug = themes[(m * 3 + k) % 10];
            const path = "/news/" + month + "/" + slug;
            add(path, titleOf(slug), 200, "news", "Communications", month + "-" + two(2 + k * 3) + "T08:00:00Z", containers(path));
        }
    }
    // Pages that were built outside of the content system
    add("/apps/parking-map/index.html", "Parking map", 200, null, null, null, [OLD]);
    add("/apps/tree-register/index.html", "Tree register", 200, null, null, null, [OLD]);
    add("/apps/webcam-harbour/index.html", "Harbour webcam", 200, null, null, null, []);
    // Links that lead nowhere or somewhere else
    add("/events/summer-fair-2023", "Page not found", 404, "error", null, null, [OLD]);
    add("/events/christmas-market-2024", "Page not found", 404, "error", null, null, [OLD]);
    add("/waste/calendar-2024.html", "Page not found", 404, "error", null, null, [OLD]);
    add("/forms/noise-complaint", "Something went wrong", 500, "error", null, null, [OLD]);
    add("/bins", null, 301, null, null, null, []);
    add("/jobs", null, 301, null, null, null, []);
    add("/vote", null, 301, null, null, null, []);
    pages.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
    crawls[0].pageCount = pages.length;

    const museum = ["/", "/exhibitions", "/visit"].map((path, i) => ({
        url: "https://museum.eastmere.example" + path,
        title: ["Eastmere Museum", "Exhibitions", "Plan your visit"][i],
        statusCode: 200,
        template: "article",
        department: "Libraries and Culture",
        lastModified: "2026-02-0" + (i + 3) + "T12:00:00Z",
        tagContainers: [NEW],
        loadTimeMs: 610 + i * 85,
    }));
    const stored = { crawl_0311: pages, crawl_0310m: museum };

    return {
        listCrawls({ site }) {
            return { crawls: crawls.filter(c => !site || c.site === site) };
        },
        listCrawledPages({ crawlId, cursor }) {
            if (!crawls.some(c => c.id === crawlId)) throw new Error("Unknown crawl: " + crawlId);
            const all = stored[crawlId];
            if (!all) throw new Error("No pages stored for crawl " + crawlId);
            const start = cursor ? Number(cursor.slice(2)) : 0;
            if (!(start >= 0 && start < all.length)) throw new Error("Invalid cursor: " + cursor);
            return {
                pages: all.slice(start, start + 50),
                nextCursor: start + 50 < all.length ? "p_" + (start + 50) : null,
            };
        },
    };
}
