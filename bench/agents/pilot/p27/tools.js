(now) => {
    // path, title, type, sessions, bounce rate, engagement in seconds, conversions (May 2026)
    const pages = [
        ["/", "Home", "home", 21890, 0.341, 74, 612],
        ["/tents", "Tents", "category", 9120, 0.402, 88, 233],
        ["/lp/spring-sale", "Spring sale: up to 40% off", "landing", 8420, 0.462, 69, 391],
        ["/backpacks", "Backpacks", "category", 7755, 0.437, 81, 187],
        ["/blog/how-to-waterproof-a-tent", "How to waterproof a tent", "blog", 6480, 0.823, 142, 12],
        ["/lp/free-shipping-weekend", "Free shipping this weekend", "landing", 5310, 0.713, 28, 96],
        ["/lp/tent-finder", "Find the right tent", "landing", 4275, 0.384, 117, 204],
        ["/blog/best-weekend-hikes-lake-district", "The best weekend hikes in the Lake District", "blog", 4130, 0.788, 163, 9],
        ["/lp/newsletter-signup", "10% off your first order", "landing", 3980, 0.558, 35, 842],
        ["/lp/hiking-boots-guide", "Hiking boots: the complete guide", "landing", 3644, 0.746, 58, 41],
        ["/products/ridgeline-2p-tent", "Ridgeline 2P tent", "product", 3310, 0.521, 96, 148],
        ["/lp/student-discount", "Student discount", "landing", 2890, 0.691, 31, 119],
        ["/products/trailmate-45-backpack", "Trailmate 45 backpack", "product", 2874, 0.548, 84, 102],
        ["/help/returns", "Returns and refunds", "help", 2440, 0.476, 66, 0],
        ["/lp/gift-cards", "Gift cards", "landing", 2215, 0.603, 40, 87],
        ["/lp/summer-camp-2026", "Gear up for summer camp", "landing", 1987, 0.812, 19, 14],
        ["/products/featherlite-sleeping-bag", "Featherlite sleeping bag", "product", 1933, 0.712, 51, 44],
        ["/help/delivery-times", "Delivery times", "help", 1810, 0.729, 33, 0],
        ["/lp/app-download", "Get the app", "landing", 1742, 0.779, 16, 73],
        ["/lp/trail-running", "Trail running starts here", "landing", 1520, 0.655, 47, 38],
        ["/blog/layering-for-cold-weather", "Layering for cold weather", "blog", 1265, 0.804, 128, 3],
        ["/lp/refer-a-friend", "Refer a friend", "landing", 1188, 0.684, 26, 57],
        ["/lp/climbing-starter-kit", "Climbing starter kit", "landing", 936, 0.527, 72, 29],
        ["/lp/kids-backpacks", "Backpacks for kids", "landing", 864, 0.731, 30, 11],
        ["/lp/repair-service", "We repair your gear", "landing", 702, 0.495, 64, 35],
        ["/lp/members-early-access", "Early access for members", "landing", 640, 0.418, 79, 66],
        ["/lp/instagram-april", "As seen on Instagram", "landing", 538, 0.867, 12, 4],
        ["/lp/black-friday-2025", "Black Friday 2025", "landing", 412, 0.893, 9, 0],
        ["/lp/winter-clearance", "Winter clearance", "landing", 304, 0.766, 21, 5],
        ["/lp/podcast-offer", "Offer for podcast listeners", "landing", 187, 0.941, 8, 1],
        ["/lp/partner-alpine-club", "For Alpine Club members", "landing", 96, 0.302, 93, 17],
    ];
    const months = {
        "2026-04": { scale: 0.92, shift: -0.015 },
        "2026-05": { scale: 1, shift: 0 },
        "2026-06": { scale: 0.07, shift: 0.01 },
    };
    const report = (month) => {
        if (!/^\d{4}-\d{2}$/.test(month)) throw new Error("month must look like 2026-05");
        const m = months[month];
        if (!m) return [];
        return pages.map(([path, title, type, sessions, bounceRate, avgEngagementSeconds, conversions]) => ({
            path,
            title,
            type,
            sessions: Math.round(sessions * m.scale),
            users: Math.round(sessions * m.scale * 0.83),
            bounceRate: Math.round((bounceRate + m.shift) * 1000) / 1000,
            avgEngagementSeconds,
            conversions: Math.round(conversions * m.scale),
        }));
    };
    return {
        getPageReport({ month, type }) {
            return { month, pages: report(month).filter(p => !type || p.type === type) };
        },
        getTrafficSources({ month, path }) {
            if (!pages.some(p => p[0] === path)) throw new Error("Page not found: " + path);
            const page = report(month).find(p => p.path === path);
            if (!page) return { month, path, sources: [] };
            const organic = Math.round(page.sessions * 0.48);
            const email = Math.round(page.sessions * 0.3);
            return {
                month,
                path,
                sources: [
                    { source: "google", medium: "organic", sessions: organic },
                    { source: "newsletter", medium: "email", sessions: email },
                    { source: "instagram", medium: "social", sessions: page.sessions - organic - email },
                ],
            };
        },
    };
}
