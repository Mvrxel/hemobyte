(now) => {
    const months = ["2025-12", "2026-01", "2026-02"];
    // path, title, group, [sessions, bounces] for each month, seconds on page, submissions per 100 sessions
    const pages = [
        ["/lp/heat-pump-tariff", "The tariff for your heat pump", "campaign", [3920, 1960], [5104, 2399], [4812, 2310], 96, 4.1],
        ["/lp/solar-roof-check", "Is your roof right for solar?", "campaign", [1210, 811], [2875, 2041], [3925, 2944], 41, 1.9],
        ["/lp/ev-home-charger", "Charge your car at home", "campaign", [2688, 1801], [2931, 2110], [2760, 2153], 38, 1.2],
        ["/lp/switch-and-save", "Switch and save 120 euros", "campaign", [12480, 7114], [10950, 6351], [9134, 5389], 72, 6.3],
        ["/lp/green-gas-winter", "Green gas for the winter", "campaign", [4310, 3189], [2240, 1770], [1288, 1082], 22, 0.6],
        ["/lp/move-house-bonus", "Moving? Take your power along", "campaign", [1433, 860], [1822, 1075], [1975, 1146], 64, 5.2],
        ["/lp/refer-a-friend", "Refer a friend", "campaign", [905, 597], [874, 603], [842, 606], 47, 3.3],
        ["/lp/student-power", "Power for students", "campaign", [388, 241], [702, 449], [611, 397], 55, 2.8],
        ["/lp/smart-meter-offer", "Your new smart meter", "campaign", [1690, 1132], [2017, 1392], [2204, 1499], 51, 2.2],
        ["/lp/black-friday-2025", "Black Friday 2025", "campaign", [5210, 4012], [263, 224], [94, 83], 11, 0],
        ["/lp/business-fixed-price", "Fixed price for business customers", "campaign", [512, 348], [498, 350], [467, 341], 58, 1.7],
        ["/lp/heating-check-gift", "Free heating check", "campaign", [0, 0], [940, 742], [1530, 1270], 19, 0.8],
        ["/lp/district-heating-north", "District heating for the north of the city", "campaign", [301, 142], [355, 160], [388, 171], 118, 7.5],
        ["/lp/football-tickets-draw", "Win tickets for the derby", "campaign", [0, 0], [0, 0], [6420, 5168], null, 11.4],
        ["/lp/app-launch", "Everything in one app", "campaign", [2950, 2095], [1604, 1107], [1120, 762], 33, 0.9],
        ["/lp/loyalty-points", "Collect points, get rewards", "campaign", [790, 529], [755, 513], [733, 506], 49, 2.5],
        ["/electricity", "Electricity tariffs", "product", [15230, 5940], [17811, 6768], [16020, 6248], 104, 3.9],
        ["/gas", "Gas tariffs", "product", [9120, 3830], [9904, 4061], [8233, 3540], 98, 3.1],
        ["/solar", "Solar systems", "product", [2790, 1283], [3544, 1595], [4102, 1928], 121, 1.8],
        ["/heat-pumps", "Heat pumps", "product", [2210, 995], [2633, 1158], [2590, 1191], 133, 1.4],
        ["/charging-stations", "Charging stations map", "product", [3080, 2187], [2951, 2125], [3177, 2319], null, 0],
        ["/service/meter-reading", "Submit your meter reading", "service", [22140, 4207], [31870, 5736], [12095, 2540], 87, 71.2],
        ["/service/contact", "Contact", "service", [6012, 1984], [7455, 2386], [6190, 2043], 59, 12.6],
        ["/service/power-cut", "Report a power cut", "service", [1804, 1353], [2977, 2263], [1466, 1085], 28, 8.8],
        ["/service/moving", "Report a move", "service", [2399, 648], [2710, 759], [2548, 713], 143, 55.4],
        ["/blog/save-energy-10-tips", "10 tips to save energy at home", "blog", [8820, 7056], [9417, 7628], [7702, 6239], 66, 0.1],
        ["/blog/what-uses-most-power", "What uses the most power?", "blog", [4105, 3366], [4890, 3961], [4433, 3635], 71, 0.1],
        ["/blog/balcony-solar-rules", "Balcony solar: what is allowed", "blog", [1210, 811], [1986, 1351], [2875, 1984], 108, 0.3],
        ["/blog/heat-pump-old-house", "Heat pumps in old houses", "blog", [1644, 1151], [2003, 1382], [1897, 1347], 126, 0.4],
    ];
    return {
        getEntryPageReport({ month, pageGroup }) {
            const m = months.indexOf(month);
            if (m < 0) throw new Error("No report for month " + month + ". Reports exist from 2025-12 to 2026-02.");
            const rows = pages
                .filter(p => (!pageGroup || p[2] === pageGroup) && p[3 + m][0] > 0)
                .map(p => ({
                    path: p[0],
                    title: p[1],
                    pageGroup: p[2],
                    sessions: p[3 + m][0],
                    bounceRate: Math.round((p[3 + m][1] / p[3 + m][0]) * 10000) / 10000,
                    avgSecondsOnPage: p[6],
                    formSubmissions: Math.round((p[3 + m][0] * p[7]) / 100),
                }));
            rows.sort((a, b) => b.sessions - a.sessions);
            return { month, rows };
        },
    };
}
