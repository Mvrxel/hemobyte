(now) => {
    const pages = [
        { path: "/", title: "Harcombe Farm", status: "published", lastEditedOn: "2026-09-02", share: 0.6 },
        { path: "/christmas-trees", title: "Christmas trees", status: "published", lastEditedOn: "2026-09-29", share: 1 },
        { path: "/tree-delivery", title: "Tree delivery", status: "published", lastEditedOn: "2026-09-29", share: 0.3 },
        { path: "/wreaths", title: "Wreaths and garlands", status: "published", lastEditedOn: "2025-11-04", share: 0.35 },
        { path: "/visit", title: "Visit the farm", status: "published", lastEditedOn: "2026-05-11", share: 0.25 },
        { path: "/pumpkins", title: "Pick your own pumpkins", status: "hidden", lastEditedOn: "2024-10-30", share: 0 },
        { path: "/contact", title: "Contact and opening times", status: "published", lastEditedOn: "2025-12-01", share: 0.15 },
    ];
    // Each season runs from 1 October. `weekday` is the weekday of 1 October, 0 is Sunday.
    const seasons = [
        { year: "2023", weekday: 0, growth: 0.0009, length: 92 },
        { year: "2024", weekday: 2, growth: 0.00098, length: 92 },
        { year: "2025", weekday: 3, growth: 0.00155, length: 92 },
        { year: "2026", weekday: 4, growth: 0.0014, length: 13 },
    ];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const days = [];
    seasons.forEach((s, k) => {
        for (let d = 0; d < s.length; d++) {
            const date = s.year + (d < 31 ? "-10-" + two(d + 1) : d < 61 ? "-11-" + two(d - 30) : "-12-" + two(d - 60));
            const weekday = (s.weekday + d) % 7;
            let visits = 5 + d * d * d * s.growth;
            if (weekday === 0 || weekday === 6) visits *= 1.35;
            if (d > 72) visits *= (92 - d) / 20;
            visits += ((d * 17 + k * 5) % 11) - 4;
            days.push({ date, visits, averageSeconds: 58 + ((d * 7 + k * 3) % 40) });
        }
    });
    // Counts the days from the start of 2020, to check the length of a range.
    const before = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const dayNumber = date => {
        const y = Number(date.slice(0, 4));
        const m = Number(date.slice(5, 7));
        const leaps = Math.floor((y - 2020 + 3) / 4) + (y % 4 === 0 && m > 2 ? 1 : 0);
        return (y - 2020) * 365 + leaps + before[m - 1] + Number(date.slice(8, 10));
    };
    return {
        listPages() {
            return { pages: pages.map(({ path, title, status, lastEditedOn }) => ({ path, title, status, lastEditedOn })) };
        },
        getPageVisits({ path, from, to }) {
            const page = pages.filter(p => p.path === path)[0];
            if (!page) throw new Error("Unknown page: " + path);
            if (from > to) throw new Error("`from` must not be after `to`");
            if (dayNumber(to) - dayNumber(from) > 100) throw new Error("The range must not be longer than 100 days");
            const found = days
                .filter(d => d.date >= from && d.date <= to)
                .map(d => {
                    const visits = Math.max(0, Math.round(d.visits * page.share));
                    return { date: d.date, visits, visitors: Math.ceil(visits * 0.87), averageSeconds: d.averageSeconds };
                })
                .filter(d => d.visits > 0);
            return { path, days: found };
        },
    };
}
