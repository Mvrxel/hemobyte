(now) => {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    const websites = [
        { id: "web-11", name: "Hollins family photos", domain: "hollinsfamily.uk", platform: "gallery", diskMb: 48210 },
        { id: "web-12", name: "Cantabile Chamber Choir", domain: "cantabile-leeds.org.uk", platform: "wordpress", diskMb: 2310 },
        { id: "web-14", name: "Horsforth Allotments", domain: "horsforthallotments.org.uk", platform: "wordpress", diskMb: 640 },
        { id: "web-17", name: "Jen's sewing blog", domain: "stitchbyjen.co.uk", platform: "wordpress", diskMb: 1120 }
    ];
    // Day 1 is 11 April 2026, day 40 is 20 May 2026
    const isoDay = (day) => (day <= 20 ? "2026-04-" + two(day + 10) : "2026-05-" + two(day - 20));
    const choirStatus = { 39: "incomplete", 38: "failed", 30: "failed", 21: "incomplete", 9: "failed" };
    const notes = {
        incomplete: "Database could not be read, only files were saved",
        failed: "No connection to the storage"
    };
    const backups = [];
    for (let day = 40; day >= 1; day--) {
        websites.forEach((site, s) => {
            let status = "complete";
            if (site.id === "web-12") status = choirStatus[day] || "complete";
            else if ((day + s * 5) % 13 === 0) status = "failed";
            const full = Math.round(site.diskMb * 0.78) + Math.round((day - 1) * 1.1);
            backups.push({
                id: "bk-" + site.id.slice(4) + "-" + (300 + day),
                websiteId: site.id,
                kind: "nightly",
                startedAt: isoDay(day) + "T02:" + (10 + s * 15) + ":00Z",
                status: status,
                sizeMb: status === "complete" ? full : status === "incomplete" ? full - 214 : null,
                note: status === "complete" ? null : notes[status]
            });
            if (site.id === "web-12" && day === 32) {
                backups.push({
                    id: "bk-12-manual-4",
                    websiteId: site.id,
                    kind: "manual",
                    startedAt: "2026-05-11T19:48:00Z",
                    status: "complete",
                    sizeMb: 1835,
                    note: "Before the theme update"
                });
            }
        });
    }
    return {
        listWebsites() {
            return { websites: websites };
        },
        listBackups({ websiteId, page = 1 }) {
            if (!websites.some((w) => w.id === websiteId)) throw new Error("There is no website with the id " + websiteId);
            const found = backups.filter((b) => b.websiteId === websiteId);
            return { backups: found.slice((page - 1) * 15, page * 15), nextPage: page * 15 < found.length ? page + 1 : null };
        }
    };
}
