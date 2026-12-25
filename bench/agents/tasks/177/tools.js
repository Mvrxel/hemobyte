(now) => {
    const accounts = [
        { id: "act_401", name: "Norvik Germany", country: "DE", currency: "EUR", status: "active" },
        { id: "act_402", name: "Norvik Austria", country: "AT", currency: "EUR", status: "active" },
        { id: "act_405", name: "Norvik France", country: "FR", currency: "EUR", status: "active" },
        { id: "act_406", name: "Norvik Spain", country: "ES", currency: "EUR", status: "active" },
        { id: "act_408", name: "Norvik Italy", country: "IT", currency: "EUR", status: "active" },
        { id: "act_411", name: "Norvik Poland", country: "PL", currency: "PLN", status: "active" },
        { id: "act_412", name: "Norvik Sweden (until 2024)", country: "SE", currency: "SEK", status: "closed" },
        { id: "act_415", name: "Norvik Netherlands", country: "NL", currency: "EUR", status: "active" },
    ];
    const topics = {
        trademark: ["Trademarks in ad text", "The text uses a brand name that its owner has restricted."],
        destination: ["Destination not working", "The landing page returned an error when it was checked."],
        claim: ["Unreliable claims", "The ad promises a result that the landing page does not prove."],
        price: ["Unclear price", "The price in the ad is different from the price on the landing page."],
        caps: ["Style and spelling", "Too many capital letters or symbols in the headline."],
        data: ["Missing consent notice", "The form on the landing page collects personal data without a notice."],
        image: ["Image quality", "The image is blurred or cropped."],
    };
    // campaign: account, name, type, status, start, end, daily budget, ads as [headline, status, review, topics]
    const plan = [
        ["act_401", "DE Search Dishwashers", "search", "enabled", "2026-01-12", null, 420, [
            ["Geschirrspüler mit 10 Jahren Garantie", "enabled", "approved", []],
            ["Leiser als jeder Bosch", "enabled", "disapproved", ["trademark"]],
            ["Norvik Geschirrspüler ab 499 €", "enabled", "approved", []],
        ]],
        ["act_401", "DE Shopping Kitchen", "shopping", "enabled", "2025-09-01", null, 650, [
            ["Norvik Induktionsherd C60", "enabled", "approved", []],
            ["Norvik Backofen B75 Steam", "enabled", "limited", ["image"]],
        ]],
        ["act_401", "DE Display Spring Sale", "display", "paused", "2026-03-02", "2026-04-12", 300, [
            ["FRÜHLING!!! ALLES -30%", "enabled", "disapproved", ["caps"]],
            ["Frühling in der Küche", "enabled", "approved", []],
        ]],
        ["act_401", "DE Video Quiet Kitchen", "video", "enabled", "2026-02-16", "2026-06-30", 800, [
            ["Hören Sie was? Eben.", "enabled", "approved", []],
        ]],
        ["act_402", "AT Search Washing Machines", "search", "enabled", "2026-01-19", null, 120, [
            ["Waschmaschinen für kleine Bäder", "enabled", "approved", []],
            ["Halbiert Ihre Stromrechnung", "enabled", "disapproved", ["claim"]],
            ["Halbiert Ihre Stromkosten garantiert", "removed", "disapproved", ["claim"]],
        ]],
        ["act_402", "AT Shopping", "shopping", "enabled", "2025-10-06", null, 90, [
            ["Norvik Waschmaschine W8", "enabled", "approved", []],
            ["Norvik Trockner T8", "enabled", "approved", []],
        ]],
        ["act_405", "FR Search Lave-vaisselle", "search", "enabled", "2026-01-12", null, 380, [
            ["Lave-vaisselle silencieux dès 449 €", "enabled", "disapproved", ["price"]],
            ["Lave-vaisselle garantis 10 ans", "enabled", "approved", []],
            ["Livraison et pose offertes", "enabled", "approved", []],
        ]],
        ["act_405", "FR Search Fours", "search", "enabled", "2026-02-02", null, 260, [
            ["Fours vapeur Norvik", "enabled", "disapproved", ["destination"]],
            ["Cuisson vapeur à la maison", "enabled", "disapproved", ["destination"]],
            ["Fours encastrables Norvik", "paused", "disapproved", ["destination"]],
        ]],
        ["act_405", "FR Display Noël 2025", "display", "ended", "2025-11-24", "2025-12-24", 500, [
            ["Un Noël bien au chaud", "enabled", "disapproved", ["image"]],
            ["Idées cadeaux cuisine", "enabled", "approved", []],
        ]],
        ["act_406", "ES Search Lavavajillas", "search", "enabled", "2026-01-26", null, 210, [
            ["Lavavajillas silenciosos", "enabled", "approved", []],
            ["Lavavajillas con 10 años de garantía", "enabled", "in_review", []],
        ]],
        ["act_406", "ES Shopping Cocina", "shopping", "enabled", "2025-10-13", null, 240, [
            ["Horno Norvik B75", "enabled", "approved", []],
            ["Placa Norvik C60", "enabled", "approved", []],
            ["Campana Norvik H40", "enabled", "limited", ["image"]],
        ]],
        ["act_406", "ES Display Sorteo Cocina", "display", "enabled", "2026-04-06", "2026-05-31", 150, [
            ["Gana una cocina completa", "enabled", "disapproved", ["data", "destination"]],
            ["Participa en el sorteo", "enabled", "approved", []],
        ]],
        ["act_408", "IT Search Lavastoviglie", "search", "enabled", "2026-01-26", null, 230, [
            ["Lavastoviglie silenziose", "enabled", "approved", []],
            ["Lavastoviglie da incasso", "enabled", "approved", []],
        ]],
        ["act_408", "IT Video Cucina Silenziosa", "video", "paused", "2026-02-16", null, 400, [
            ["Sentite qualcosa?", "enabled", "in_review", []],
        ]],
        ["act_411", "PL Search Zmywarki", "search", "enabled", "2026-02-09", null, 700, [
            ["Zmywarki z 10-letnią gwarancją", "enabled", "approved", []],
            ["NAJTANIEJ!!! Zmywarki Norvik", "enabled", "disapproved", ["caps"]],
            ["Ciche zmywarki do 60 cm", "enabled", "approved", []],
        ]],
        ["act_411", "PL Shopping", "shopping", "enabled", "2025-11-03", null, 520, [
            ["Pralka Norvik W8", "enabled", "approved", []],
            ["Suszarka Norvik T8", "paused", "limited", ["image"]],
        ]],
        ["act_415", "NL Search Vaatwassers", "search", "enabled", "2026-01-12", null, 260, [
            ["Stille vaatwassers", "enabled", "approved", []],
            ["Beter getest dan Miele", "paused", "disapproved", ["trademark", "claim"]],
            ["Vaatwassers met 10 jaar garantie", "enabled", "approved", []],
        ]],
        ["act_415", "NL Display Keukendagen", "display", "enabled", "2026-04-13", "2026-05-10", 180, [
            ["Keukendagen bij Norvik", "enabled", "approved", []],
            ["Kom naar de Keukendagen", "enabled", "disapproved", ["image"]],
        ]],
    ];
    const paths = { DE: "norvik.example/de", AT: "norvik.example/at", FR: "norvik.example/fr", ES: "norvik.example/es", IT: "norvik.example/it", PL: "norvik.example/pl", NL: "norvik.example/nl" };
    const campaigns = [];
    const ads = [];
    plan.forEach((c, i) => {
        const id = "cmp_" + (22100 + i * 13);
        const account = accounts.filter(a => a.id === c[0])[0];
        campaigns.push({ id, accountId: c[0], name: c[1], type: c[2], status: c[3], startDate: c[4], endDate: c[5], dailyBudget: c[6] });
        c[7].forEach((a, k) => {
            ads.push({
                id: "ad_" + (870400 + i * 100 + k),
                campaignId: id,
                headline: a[0],
                finalUrl: "https://www." + paths[account.country] + "/" + c[2] + "/" + (i * 10 + k),
                status: a[1],
                review: a[2],
                policyFindings: a[3].map(t => ({ topic: topics[t][0], explanation: topics[t][1] })),
                updatedAt: "2026-04-" + (10 + ((i * 3 + k * 5) % 12)) + "T" + (10 + ((i + k) % 8)) + ":20:00Z",
            });
        });
    });
    return {
        listAdAccounts() {
            return { accounts };
        },
        listCampaigns({ accountId }) {
            const account = accounts.filter(a => a.id === accountId)[0];
            if (!account) throw new Error("Unknown account: " + accountId);
            if (account.status === "closed") throw new Error("Account " + accountId + " is closed");
            return { campaigns: campaigns.filter(c => c.accountId === accountId) };
        },
        listAds({ campaignId }) {
            if (!campaigns.some(c => c.id === campaignId)) throw new Error("Unknown campaign: " + campaignId);
            return { ads: ads.filter(a => a.campaignId === campaignId) };
        },
    };
}
