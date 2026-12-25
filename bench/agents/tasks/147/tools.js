(now) => {
    const site = "https://www.healthnorth.example";
    // slug, target path, title, campaign, medium, created at, created by, archived, clicks
    const rows = [
        ["flu26-scr", "/flu/book?utm_medium=screen&utm_campaign=flu-2026", "Flu 2026/27 waiting room screens", "Flu 2026/27", "screen", "2026-10-06T09:12:00Z", "Orla Byrne", false, 212],
        ["flu26-news", "/flu/book?utm_medium=email&utm_campaign=flu-2026", "Flu 2026/27 newsletter October", "Flu 2026/27", "email", "2026-09-29T13:40:00Z", "Orla Byrne", false, 1874],
        ["flu26-fly", "/flu/book?utm_medium=flyer&utm_campaign=flu-2026", "Flu 2026/27 flyer pharmacies", "Flu 2026/27", "flyer", "2026-09-10T08:31:00Z", "Daniel Okoro", false, 655],
        ["flu26-ph", "/flu/book?utm_medium=poster&utm_source=pharmacy&utm_campaign=flu-2026", "Flu 2026/27 poster pharmacies", "Flu 2026/27", "poster", "2026-09-08T14:05:00Z", "Daniel Okoro", false, 1391],
        ["flu26-gp", "/flu/book?utm_medium=poster&utm_source=gp&utm_campaign=flu-2026", "Flu 2026/27 poster GP practices", "Flu 2026/27", "poster", "2026-09-08T13:58:00Z", "Daniel Okoro", false, 980],
        ["flu26-apo", "/flu?utm_medium=poster&utm_campaign=flu-2026", "Flu 2026/27 poster pharmacies (first version, wrong page)", "Flu 2026/27", "poster", "2026-09-07T16:20:00Z", "Daniel Okoro", true, 3],
        ["measles-sch", "/measles/schools", "Measles letter to schools", "Measles 2026", "flyer", "2026-08-19T07:45:00Z", "Orla Byrne", false, 402],
        ["heat26", "/heat/tips", "Heat tips poster care homes", "Heat 2026", "poster", "2026-05-27T11:02:00Z", "Ines Fournier", false, 318],
        ["heat26-ph", "/heat/medicines", "Heat and medicines poster pharmacies", "Heat 2026", "poster", "2026-05-27T11:09:00Z", "Ines Fournier", false, 274],
        ["tick-app", "/ticks/check", "Ticks social posts spring", "Ticks 2026", "social", "2026-04-14T09:30:00Z", "Orla Byrne", false, 2260],
        ["nosmoke", "/stop-smoking/course", "Stop smoking course flyer pharmacies", null, "flyer", "2026-01-12T10:00:00Z", "Ines Fournier", false, 731],
        ["flu25-pr", "/press/flu-season-2025", "Flu 2025/26 press release", "Flu 2025/26", "press", "2025-10-02T08:00:00Z", "Orla Byrne", false, 143],
        ["flu25-fly", "/flu/book?utm_medium=flyer&utm_campaign=flu-2025", "Flu 2025/26 flyer pharmacies", "Flu 2025/26", "flyer", "2025-09-11T09:25:00Z", "Daniel Okoro", false, 1208],
        ["flu25-ph", "/flu/book?utm_medium=poster&utm_source=pharmacy&utm_campaign=flu-2025", "Flu 2025/26 poster pharmacies", "Flu 2025/26", "poster", "2025-09-09T12:44:00Z", "Daniel Okoro", false, 4417],
        ["flu25-gp", "/flu/book?utm_medium=poster&utm_source=gp&utm_campaign=flu-2025", "Flu 2025/26 poster GP practices", "Flu 2025/26", "poster", "2025-09-09T12:40:00Z", "Daniel Okoro", false, 3026],
        ["blood25", "/blood-donation/dates", "Blood donation poster town halls", null, "poster", "2025-06-03T15:15:00Z", "Ines Fournier", true, 589],
    ];
    const links = rows.map((r, i) => ({
        id: "lnk_" + (90412 - i * 137),
        shortUrl: "https://go.healthnorth.example/" + r[0],
        targetUrl: site + r[1],
        title: r[2],
        campaign: r[3],
        medium: r[4],
        createdAt: r[5],
        createdBy: r[6],
        archived: r[7],
        totalClicks: r[8],
    }));
    links.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
    return {
        searchLinks({ query = "", medium, includeArchived = false }) {
            const words = query.toLowerCase().split(" ").filter(w => w !== "");
            const found = links.filter(l => {
                const text = (l.title + " " + (l.campaign || "")).toLowerCase();
                return words.every(w => text.indexOf(w) >= 0)
                    && (!medium || l.medium === medium)
                    && (includeArchived || !l.archived);
            });
            return { links: found };
        },
    };
}
