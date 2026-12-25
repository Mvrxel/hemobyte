(now) => {
    const children = [
        { id: "chd_daan", name: "Daan", birthYear: 2012, limits: { weekdayMinutes: 150, weekendMinutes: 210 }, devices: [{ id: "dev_11", name: "Daan's phone" }, { id: "dev_12", name: "Laptop upstairs" }] },
        { id: "chd_fleur", name: "Fleur", birthYear: 2015, limits: { weekdayMinutes: 90, weekendMinutes: 150 }, devices: [{ id: "dev_21", name: "Fleur's phone" }, { id: "dev_30", name: "Family tablet" }] },
        { id: "chd_bram", name: "Bram", birthYear: 2018, limits: { weekdayMinutes: 45, weekendMinutes: 90 }, devices: [{ id: "dev_30", name: "Family tablet" }] }
    ];
    const apps = [
        { id: "app_yt", name: "YouTube", category: "video", ageRating: "12+" },
        { id: "app_ytk", name: "YouTube Kids", category: "video", ageRating: "4+" },
        { id: "app_mc", name: "Minecraft", category: "games", ageRating: "9+" },
        { id: "app_bs", name: "Brawl Stars", category: "games", ageRating: "9+" },
        { id: "app_rbx", name: "Roblox", category: "games", ageRating: "12+" },
        { id: "app_wa", name: "WhatsApp", category: "social", ageRating: "13+" },
        { id: "app_snap", name: "Snapchat", category: "social", ageRating: "13+" },
        { id: "app_mag", name: "Magister", category: "school", ageRating: null },
        { id: "app_sq", name: "Squla", category: "school", ageRating: "4+" },
        { id: "app_spot", name: "Spotify", category: "music", ageRating: "12+" },
        { id: "app_duo", name: "Duolingo", category: "school", ageRating: "4+" }
    ];

    // child, device, app, usual minutes on a weekday, usual minutes at the weekend
    const habits = [
        ["chd_daan", "dev_11", "app_yt", 34, 52],
        ["chd_daan", "dev_11", "app_snap", 28, 35],
        ["chd_daan", "dev_11", "app_wa", 15, 18],
        ["chd_daan", "dev_11", "app_bs", 26, 40],
        ["chd_daan", "dev_12", "app_mc", 30, 75],
        ["chd_daan", "dev_12", "app_yt", 18, 24],
        ["chd_daan", "dev_12", "app_mag", 12, 6],
        ["chd_fleur", "dev_21", "app_wa", 14, 20],
        ["chd_fleur", "dev_21", "app_spot", 16, 22],
        ["chd_fleur", "dev_21", "app_rbx", 27, 48],
        ["chd_fleur", "dev_30", "app_yt", 20, 31],
        ["chd_fleur", "dev_30", "app_rbx", 11, 26],
        ["chd_fleur", "dev_30", "app_duo", 9, 7],
        ["chd_bram", "dev_30", "app_ytk", 21, 44],
        ["chd_bram", "dev_30", "app_mc", 13, 38],
        ["chd_bram", "dev_30", "app_sq", 10, 5]
    ];
    // how busy each of the four weeks was, in percent; school was closed in the second one
    const weeks = { chd_daan: [105, 140, 122, 100], chd_fleur: [90, 125, 85, 100], chd_bram: [95, 150, 78, 100] };
    const two = n => (n < 10 ? "0" : "") + n;

    // 12 October to 8 November 2026; 12 October is a Monday
    const usage = [];
    for (let d = 0; d < 28; d++) {
        const date = d < 20 ? "2026-10-" + two(12 + d) : "2026-11-" + two(d - 19);
        const weekend = d % 7 >= 5;
        habits.forEach((h, i) => {
            if ((d * 5 + i * 3) % 11 === 0) return;
            // Fleur was at scout camp from 24 to 26 October without a phone
            if (h[0] === "chd_fleur" && date >= "2026-10-24" && date <= "2026-10-26") return;
            const percent = 55 + (d * 37 + i * 23) % 85;
            const usual = weekend ? h[4] : h[3];
            const minutes = Math.max(1, Math.floor(usual * percent * weeks[h[0]][Math.floor(d / 7)] / 10000));
            usage.push({ childId: h[0], date: date, deviceId: h[1], appId: h[2], minutes: minutes });
        });
    }

    return {
        listChildren() {
            return { children: children };
        },
        getUsage({ childId, from, to }) {
            if (!children.some(c => c.id === childId)) throw new Error("Child not found: " + childId);
            return {
                childId: childId,
                rows: usage.filter(u => u.childId === childId && u.date >= from && u.date <= to)
                    .map(u => ({ date: u.date, deviceId: u.deviceId, appId: u.appId, minutes: u.minutes }))
            };
        },
        getApps({ appIds }) {
            return {
                apps: appIds.map(id => {
                    const app = apps.filter(a => a.id === id)[0];
                    if (!app) throw new Error("App not found: " + id);
                    return app;
                })
            };
        }
    };
}
