(now) => {
    const november = [
        ["(direct)", "(none)", 412, 351, 0.46, 94, 9],
        ["bing", "organic", 61, 55, 0.41, 102, 2],
        ["booking.com", "referral", 9, 9, 0.67, 31, 0],
        ["chatgpt.com", "referral", 11, 10, 0.36, 128, 1],
        ["duckduckgo", "organic", 38, 34, 0.39, 110, 1],
        ["ecosia.org", "referral", 14, 13, 0.43, 87, 0],
        ["facebook.com", "referral", 96, 88, 0.58, 52, 1],
        ["fb", "social", 88, 79, 0.49, 71, 2],
        ["google", "cpc", 143, 131, 0.52, 66, 5],
        ["google", "organic", 691, 574, 0.38, 121, 17],
        ["google.co.uk", "referral", 12, 12, 0.5, 58, 0],
        ["ig", "social", 52, 47, 0.55, 49, 1],
        ["instagram.com", "referral", 31, 29, 0.61, 40, 0],
        ["l.facebook.com", "referral", 44, 41, 0.57, 55, 1],
        ["l.instagram.com", "referral", 69, 63, 0.59, 44, 1],
        ["lm.facebook.com", "referral", 23, 22, 0.65, 38, 0],
        ["m.facebook.com", "referral", 171, 158, 0.62, 41, 3],
        ["maps.google.com", "referral", 57, 52, 0.28, 143, 4],
        ["newsletter", "email", 64, 58, 0.31, 136, 4],
        ["tripadvisor.co.uk", "referral", 73, 70, 0.34, 118, 2],
        ["visitpembrokeshire.com", "referral", 118, 109, 0.29, 151, 6],
        ["walescoastpath.gov.uk", "referral", 29, 27, 0.38, 97, 1],
        ["yahoo", "organic", 17, 16, 0.47, 76, 0],
    ];
    const pages = [
        ["/", "Tŷ Gwylan B&B, Pembrokeshire", 1104, 48],
        ["/rooms", "Our rooms", 731, 96],
        ["/prices", "Prices and offers", 502, 81],
        ["/enquire", "Booking enquiry", 268, 122],
        ["/breakfast", "Breakfast", 197, 64],
        ["/walks", "Walks from the door", 183, 174],
        ["/find-us", "How to find us", 141, 59],
        ["/dogs", "Bringing your dog", 118, 73],
        ["/blog/puffins-skomer", "When to see the puffins on Skomer", 86, 203],
        ["/privacy", "Privacy", 12, 22],
    ];
    const share = { "2026-10": 1.35, "2026-11": 1, "2026-12": 0.07 };
    const scale = (n, f) => Math.round(n * f);
    return {
        getTrafficSources({ month }) {
            const f = share[month];
            if (!f) return { month, rows: [] };
            const rows = november
                .map(r => ({
                    source: r[0],
                    medium: r[1],
                    visits: scale(r[2], f),
                    visitors: scale(r[3], f),
                    bounceRate: r[4],
                    averageSeconds: r[5],
                    enquiries: scale(r[6], f),
                }))
                .filter(r => r.visits > 0);
            return { month, rows };
        },
        getTopPages({ month, limit = 10 }) {
            const f = share[month];
            if (!f) return { month, rows: [] };
            const rows = pages
                .map(p => ({ path: p[0], title: p[1], visits: scale(p[2], f), averageSeconds: p[3] }))
                .filter(p => p.visits > 0);
            return { month, rows: rows.slice(0, limit) };
        },
    };
}
