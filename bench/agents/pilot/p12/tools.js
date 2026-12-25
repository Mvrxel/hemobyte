(now) => {
    const campaigns = [
        { id: "CMP-11", name: "Guitar lessons", status: "enabled", dailyBudget: 90 },
        { id: "CMP-12", name: "Piano lessons", status: "enabled", dailyBudget: 85 },
        { id: "CMP-13", name: "Singing lessons", status: "enabled", dailyBudget: 60 },
        { id: "CMP-14", name: "Kids", status: "enabled", dailyBudget: 60 },
        { id: "CMP-15", name: "Our name", status: "enabled", dailyBudget: 10 },
        { id: "CMP-16", name: "Music school general", status: "enabled", dailyBudget: 25 },
    ];

    // campaign, keyword, match type, status, then for February: impressions, clicks, cost in cents, trial lessons
    const keywords = [
        [0, "guitar lessons denver", "exact", "enabled", 3120, 284, 61240, 19],
        [0, "guitar lessons denver", "phrase", "enabled", 2210, 141, 33870, 7],
        [0, "guitar teacher near me", "phrase", "enabled", 1840, 122, 27450, 8],
        [0, "acoustic guitar lessons", "phrase", "enabled", 960, 58, 12180, 4],
        [0, "electric guitar lessons", "phrase", "enabled", 870, 49, 10830, 3],
        [0, "bass guitar lessons denver", "exact", "enabled", 410, 31, 6420, 2],
        [0, "learn guitar online free", "broad", "enabled", 9870, 236, 21240, 0],
        [0, "used guitars denver", "phrase", "enabled", 4310, 137, 13175, 0],
        [0, "guitar tabs", "broad", "enabled", 5240, 64, 4480, 0],
        [0, "adult guitar lessons", "exact", "enabled", 620, 47, 9910, 5],
        [0, "guitar tuning app", "broad", "paused", 2980, 41, 2870, 0],

        [1, "piano lessons denver", "exact", "enabled", 2890, 251, 58620, 17],
        [1, "piano lessons denver", "phrase", "enabled", 1930, 118, 29140, 6],
        [1, "piano teacher near me", "phrase", "enabled", 1710, 109, 25330, 7],
        [1, "adult piano lessons", "phrase", "enabled", 1040, 76, 17260, 6],
        [1, "piano for sale denver", "broad", "enabled", 6620, 171, 18715, 0],
        [1, "piano tuning denver", "broad", "enabled", 1480, 52, 7840, 0],
        [1, "jazz piano lessons", "exact", "enabled", 290, 22, 4710, 2],
        [1, "keyboard lessons", "phrase", "enabled", 540, 33, 6190, 1],
        [1, "piano chords chart", "broad", "paused", 3350, 29, 1960, 0],
        [1, "beginner piano class", "phrase", "enabled", 730, 51, 10640, 3],

        [2, "singing lessons denver", "exact", "enabled", 1980, 166, 37410, 11],
        [2, "voice lessons near me", "phrase", "enabled", 1620, 113, 26120, 8],
        [2, "vocal coach denver", "exact", "enabled", 880, 71, 16980, 4],
        [2, "singing competition 2026", "broad", "enabled", 7450, 158, 14360, 0],
        [2, "karaoke bar denver", "broad", "enabled", 5930, 124, 11820, 0],
        [2, "learn to sing", "phrase", "enabled", 1350, 62, 9870, 0],
        [2, "choir denver", "broad", "enabled", 990, 37, 4150, 1],
        [2, "breathing exercises for singers", "broad", "enabled", 1120, 26, 1890, 0],

        [3, "music lessons for kids", "phrase", "enabled", 2140, 159, 34980, 12],
        [3, "kids piano lessons", "phrase", "enabled", 1560, 117, 25840, 9],
        [3, "kids guitar lessons", "phrase", "enabled", 1190, 84, 18320, 5],
        [3, "violin lessons for children", "phrase", "enabled", 860, 63, 13450, 4],
        [3, "toddler music class denver", "exact", "enabled", 740, 68, 12690, 6],
        [3, "summer music camp denver", "phrase", "enabled", 1270, 81, 14910, 2],
        [3, "birthday party ideas kids", "broad", "enabled", 4080, 73, 6240, 0],
        [3, "drum lessons for kids", "phrase", "enabled", 690, 46, 9280, 3],

        [4, "high plains music school", "exact", "enabled", 1430, 512, 8190, 31],
        [4, "high plains music", "phrase", "enabled", 980, 243, 4370, 12],
        [4, "high plains school denver", "broad", "enabled", 610, 38, 1520, 1],

        [5, "music school denver", "exact", "enabled", 1370, 121, 28760, 9],
        [5, "music teacher jobs", "phrase", "enabled", 3240, 97, 10490, 0],
        [5, "music theory explained", "broad", "enabled", 2760, 44, 3310, 0],
        [5, "rent a practice room denver", "phrase", "enabled", 520, 39, 5480, 1],
    ];

    // The ads started in January 2026. The other months are a share of February.
    const shares = { "2026-01": 0.9, "2026-02": 1, "2026-03": 0.1 };

    return {
        listCampaigns() {
            return campaigns;
        },
        getKeywordReport({ month, campaignId, page = 1 }) {
            const share = shares[month];
            const rows = share === undefined ? [] : keywords.map((k, i) => {
                const clicks = Math.floor(k[5] * share);
                const cents = Math.floor(k[6] * share);
                return {
                    keywordId: "KW-" + (60401 + i),
                    keyword: k[1],
                    matchType: k[2],
                    campaignId: campaigns[k[0]].id,
                    campaignName: campaigns[k[0]].name,
                    status: k[3],
                    impressions: Math.floor(k[4] * share),
                    clicks: clicks,
                    cost: cents / 100,
                    averageCpc: clicks === 0 ? null : Math.round(cents / clicks) / 100,
                    conversions: Math.floor(k[7] * share),
                };
            }).filter(r => !campaignId || r.campaignId === campaignId);
            return {
                rows: rows.slice((page - 1) * 25, page * 25),
                totalRows: rows.length,
                nextPage: page * 25 < rows.length ? page + 1 : null,
            };
        },
    };
}
