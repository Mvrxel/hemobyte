(now) => {
    const markets = [
        { code: "uk", name: "United Kingdom", timeZone: "Europe/London", language: "en", contactEmail: "social.uk@solvanehotels.example" },
        { code: "de", name: "Germany", timeZone: "Europe/Berlin", language: "de", contactEmail: "social.de@solvanehotels.example" },
        { code: "us", name: "United States", timeZone: "America/New_York", language: "en", contactEmail: "social.us@solvanehotels.example" },
        { code: "br", name: "Brazil", timeZone: "America/Sao_Paulo", language: "pt", contactEmail: "social.br@solvanehotels.example" },
        { code: "ae", name: "United Arab Emirates", timeZone: "Asia/Dubai", language: "en", contactEmail: "social.me@solvanehotels.example" },
        { code: "in", name: "India", timeZone: "Asia/Kolkata", language: "en", contactEmail: "social.in@solvanehotels.example" },
        { code: "jp", name: "Japan", timeZone: "Asia/Tokyo", language: "ja", contactEmail: "social.jp@solvanehotels.example" },
        { code: "au", name: "Australia", timeZone: "Australia/Sydney", language: "en", contactEmail: "social.au@solvanehotels.example" },
    ];
    const S = "Spring getaways";
    const L = "Solvane Lisbon opening";
    // market, network, text, campaign, scheduled at, status
    const rows = [
        ["uk", "instagram", "Two nights, one sea view. Our spring rates are here.", S, "2026-03-18T09:00:00Z", "published"],
        ["us", "linkedin", "We are hiring front desk managers in Boston and Miami.", null, "2026-03-18T14:00:00Z", "published"],
        ["de", "facebook", "Frühling an der Ostsee: drei Nächte, zwei bezahlen.", S, "2026-03-20T10:00:00Z", "scheduled"],
        ["jp", "instagram", "春の旅、はじまる。", S, "2026-03-20T14:30:00Z", "scheduled"],
        ["uk", "facebook", "Bank holiday plans? We have a few ideas.", S, "2026-03-23T08:30:00Z", "scheduled"],
        ["de", "instagram", "Unser neues Haus in Lissabon öffnet am 2. April.", L, "2026-03-23T09:00:00Z", "scheduled"],
        ["us", "instagram", "Lisbon, meet Solvane. Doors open April 2.", L, "2026-03-23T14:00:00Z", "scheduled"],
        ["in", "instagram", "Lisbon calling: our newest hotel opens on 2 April.", L, "2026-03-23T16:00:00Z", "scheduled"],
        ["br", "instagram", "Lisboa ganha um novo Solvane em 2 de abril.", L, "2026-03-23T17:00:00Z", "scheduled"],
        ["jp", "facebook", "リスボンに新しいホテルがオープンします。", L, "2026-03-24T01:00:00Z", "scheduled"],
        ["au", "instagram", "Autumn long weekend? Book three nights, pay for two.", S, "2026-03-24T09:00:00Z", "scheduled"],
        ["us", "linkedin", "How we built our Lisbon hotel without a single plastic bottle.", L, "2026-03-24T11:15:00Z", "scheduled"],
        ["uk", "linkedin", "Meet Marta, who runs our new house in Lisbon.", L, "2026-03-24T12:00:00Z", "scheduled"],
        ["ae", "instagram", "Eid offers: late checkout for every stay.", null, "2026-03-24T17:40:00Z", "scheduled"],
        ["de", "linkedin", "Marta Reis leitet unser neues Haus in Lissabon.", L, "2026-03-25T06:30:00Z", "scheduled"],
        ["in", "facebook", "Summer holidays start early this year.", S, "2026-03-25T05:30:00Z", "scheduled"],
        ["jp", "instagram", "桜の季節に、二泊三日の旅を。", S, "2026-03-25T14:00:00Z", "scheduled"],
        ["br", "facebook", "Feriado de Páscoa com café da manhã incluído.", S, "2026-03-25T21:00:00Z", "scheduled"],
        ["uk", "x", "Lisbon opens in a week. Reply with your favourite pastel de nata place.", L, "2026-03-26T07:30:00Z", "draft"],
        ["ae", "linkedin", "Our Dubai team wins the regional service award.", null, "2026-03-26T06:00:00Z", "scheduled"],
        ["us", "facebook", "Spring break without the crowds.", S, "2026-03-26T12:00:00Z", "scheduled"],
        ["de", "facebook", "Osterbrunch in zwölf Häusern.", S, "2026-03-26T15:00:00Z", "scheduled"],
        ["au", "facebook", "Last rooms for Easter in Byron Bay.", S, "2026-03-26T19:45:00Z", "scheduled"],
        ["us", "x", "One week until Lisbon.", L, "2026-03-27T01:30:00Z", "scheduled"],
        ["in", "instagram", "Breakfast with a view, all through April.", S, "2026-03-27T02:30:00Z", "scheduled"],
        ["jp", "instagram", "リスボンまであと一週間。", L, "2026-03-27T15:00:00Z", "draft"],
        ["uk", "instagram", "Pack light. We have the rest.", S, "2026-03-27T16:30:00Z", "scheduled"],
        ["ae", "facebook", "Friday brunch is back on the terrace.", null, "2026-03-27T03:30:00Z", "cancelled"],
        ["br", "instagram", "Mala pronta? Tarifas de outono até 30 de abril.", S, "2026-03-28T10:30:00Z", "scheduled"],
        ["au", "instagram", "Rainy Sunday, warm pool.", null, "2026-03-28T22:15:00Z", "scheduled"],
        ["us", "instagram", "Sunday mornings are for room service.", S, "2026-03-28T15:00:00Z", "scheduled"],
        ["de", "instagram", "Sonntag. Ausschlafen. Frühstück bis zwölf.", S, "2026-03-29T06:00:00Z", "scheduled"],
        ["uk", "facebook", "The clocks changed. Our breakfast hours did not.", null, "2026-03-29T07:00:00Z", "scheduled"],
        ["jp", "facebook", "日曜日は、ゆっくり朝食を。", S, "2026-03-29T03:00:00Z", "scheduled"],
        ["uk", "x", "Four more sleeps until Lisbon.", L, "2026-03-29T20:20:00Z", "scheduled"],
        ["us", "facebook", "Easter egg hunts at 14 of our hotels.", S, "2026-03-31T14:00:00Z", "scheduled"],
        ["de", "instagram", "Lissabon ist offen!", L, "2026-04-02T08:00:00Z", "scheduled"],
        ["au", "x", "Lisbon is open.", L, "2026-04-02T21:00:00Z", "draft"],
    ];
    const people = ["Hannah Cole", "Rui Tavares", "Hannah Cole", "Mei Tanaka"];
    const posts = rows.map((r, i) => ({
        id: "post_" + (66120 + ((i * 19) % 41) * 3),
        marketCode: r[0],
        network: r[1],
        text: r[2],
        campaign: r[3],
        scheduledAt: r[4],
        status: r[5],
        createdBy: people[i % people.length],
    }));
    posts.sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : a.scheduledAt > b.scheduledAt ? 1 : 0));
    return {
        listMarkets() {
            return { markets };
        },
        listPosts({ from, to, marketCode, cursor }) {
            if (!from || !to || from > to) throw new Error("from and to must be dates, and from must not be after to");
            const found = posts.filter(p => {
                const day = p.scheduledAt.slice(0, 10);
                return day >= from.slice(0, 10) && day <= to.slice(0, 10) && (!marketCode || p.marketCode === marketCode);
            });
            const start = cursor ? Number(cursor.slice(4)) : 0;
            if (!(start >= 0 && start <= found.length)) throw new Error("Invalid cursor: " + cursor);
            return {
                posts: found.slice(start, start + 20),
                nextCursor: start + 20 < found.length ? "cur_" + (start + 20) : null,
            };
        },
    };
}
