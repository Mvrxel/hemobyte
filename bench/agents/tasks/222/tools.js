(now) => {
    const rows = [
        ["marta lindqvist piano", 96, 141, 1.1],
        ["lindqvist piano lessons", 58, 83, 1],
        ["marta lindqvist", 41, 118, 1.9],
        ["piano lessons southville", 37, 212, 3.2],
        ["piano teacher bedminster", 31, 264, 4.1],
        ["adult piano lessons bristol", 22, 618, 8.7],
        ["piano lessons bs3", 19, 97, 2.6],
        ["piano teacher bristol", 17, 1480, 13.4],
        ["learn piano as an adult bristol", 14, 133, 5.2],
        ["piano lessons near me", 12, 2210, 24.8],
        ["piano lessons bristol", 11, 1935, 15.9],
        ["beginner piano lessons adults", 9, 742, 19.3],
        ["piano lessons for kids bristol", 8, 870, 12.1],
        ["lindqvist piano bristol prices", 8, 22, 1.3],
        ["jazz piano lessons bristol", 7, 305, 9.8],
        ["abrsm piano teacher bristol", 7, 188, 7.4],
        ["piano lessons north street", 6, 41, 3],
        ["piano teacher near me", 5, 1710, 22.6],
        ["how much are piano lessons uk", 5, 1265, 31.5],
        ["piano lessons for 5 year old", 4, 935, 17.2],
        ["piano lessons for seniors", 4, 388, 14.6],
        ["online piano teacher uk", 3, 1120, 38.2],
        ["grade 5 piano practice plan", 3, 690, 11.8],
        ["gift voucher piano lessons", 3, 214, 12.7],
        ["piano exam accompanist bristol", 3, 76, 6.3],
        ["how often should a child practise piano", 2, 1540, 16.3],
        ["digital piano or acoustic for beginner", 2, 1320, 27.4],
        ["piano lessons clifton bristol", 2, 248, 18.4],
        ["piano lessons totterdown", 2, 38, 5.5],
        ["marta lindqvist recital", 2, 9, 1],
        ["best age to start piano", 1, 2480, 41],
        ["piano grade 1 pieces 2026", 1, 1150, 33.7],
        ["lindqvist pianist", 1, 980, 14.8],
        ["when to start piano lessons child", 1, 905, 23.4],
        ["music teacher bristol", 1, 560, 21.7],
        ["piano tuition bristol", 1, 498, 12.9],
        ["keyboard lessons bristol", 1, 410, 13.9],
        ["piano summer course bristol", 1, 92, 8.2],
        ["sight reading practice piano", 0, 870, 52.3],
        ["piano tuner bristol", 0, 735, 36.1],
        ["adult beginner piano book", 0, 610, 45.2],
        ["easy piano duets", 0, 540, 34.4],
        ["practise piano without disturbing neighbours", 0, 415, 19.8],
        ["singing lessons bristol", 0, 330, 47.5],
        ["piano theory lessons online", 0, 265, 28.9],
    ];
    const share = { last7days: 0.08, last28days: 0.32, last3months: 1 };
    return {
        getSearchQueries({ period, limit = 25 }) {
            const part = share[period];
            if (!part) throw new Error("Unknown period: " + period);
            if (limit < 1 || limit > 500) throw new Error("limit must be between 1 and 500");
            const queries = rows
                .map(r => {
                    const clicks = Math.round(r[1] * part);
                    const impressions = Math.round(r[2] * part);
                    return {
                        query: r[0],
                        clicks,
                        impressions,
                        clickRate: impressions ? Math.round((clicks / impressions) * 10000) / 10000 : 0,
                        position: r[3],
                    };
                })
                .filter(q => q.impressions > 0);
            return { period, totalQueries: queries.length, queries: queries.slice(0, limit) };
        },
    };
}
