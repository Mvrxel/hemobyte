(now) => {
    const two = n => (n < 10 ? "0" : "") + n;
    // Every day from 10 November 2025 to 8 March 2026
    const days = [];
    [["2025-11", 10, 30], ["2025-12", 1, 31], ["2026-01", 1, 31], ["2026-02", 1, 28], ["2026-03", 1, 8]].forEach(([month, first, last]) => {
        for (let d = first; d <= last; d++) days.push(month + "-" + two(d));
    });
    // name, platform, level, code, start, end, euros per day
    const rows = [
        ["MSc Data Science, search", "google", "master", "msc-datascience-search", "2025-11-17", null, 46],
        ["MSc Data Science, LinkedIn", "linkedin", "master", "msc-datascience-li", "2025-12-01", "2026-02-15", 58],
        ["MSc Public Health, search", "google", "master", "msc-publichealth-search", "2025-11-17", null, 24],
        ["MSc Public Health, Instagram", "instagram", "master", "msc-publichealth-ig", "2026-01-12", "2026-02-22", 31],
        ["MA International Relations, search", "google", "master", "ma-intrelations-search", "2025-11-24", null, 19],
        ["MSc Renewable Energy, LinkedIn", "linkedin", "master", "msc-energy-li", "2026-01-05", "2026-02-28", 64],
        ["MA Translation, Instagram", "instagram", "master", "ma-translation-ig", "2026-02-02", "2026-02-28", 15],
        ["Part-time MBA, LinkedIn", "linkedin", "master", "mba-parttime-li", "2025-12-08", "2026-02-28", 72],
        ["Bachelor open day", "instagram", "bachelor", "ba-openday-ig", "2026-01-19", "2026-02-07", 85],
        ["BSc Computer Science, search", "google", "bachelor", "bsc-compsci-search", "2025-12-01", null, 40],
        ["PhD positions, LinkedIn", "linkedin", "phd", "phd-positions-li", "2026-01-12", null, 12],
    ];
    const campaigns = rows.map((r, i) => ({
        id: "cam_" + (5101 + i * 9),
        name: r[0],
        platform: r[1],
        degreeLevel: r[2],
        utmCampaign: r[3],
        startDate: r[4],
        endDate: r[5],
    }));
    const daySpend = (i, d) => {
        const c = campaigns[i];
        const day = days[d];
        if (day < c.startDate || (c.endDate && day > c.endDate)) return 0;
        return Math.round(rows[i][6] * (0.8 + ((d * 7 + i * 3) % 9) * 0.05) * 100) / 100;
    };

    // Code of the campaign (or none), programme
    const pattern = [
        ["msc-datascience-search", "MSc Data Science"],
        [null, "MSc Public Health"],
        ["msc-publichealth-search", "MSc Public Health"],
        ["ma-intrelations-search", "MA International Relations"],
        ["msc-datascience-li", "MSc Data Science"],
        [null, "MA International Relations"],
        ["msc-datascience-search", "MSc Data Science"],
        ["newsletter-alumni", "Part-time MBA"],
        ["msc-publichealth-search", "MSc Public Health"],
        [null, "MSc Data Science"],
        ["msc-energy-li", "MSc Renewable Energy"],
        ["msc-datascience-search", "MSc Artificial Intelligence"],
        ["ma-intrelations-search", "MA International Relations"],
        ["bsc-compsci-search", "BSc Computer Science"],
        ["msc-publichealth-ig", "MSc Public Health"],
        [null, "MA Translation"],
        ["msc-datascience-search", "MSc Data Science"],
        ["mba-parttime-li", "Part-time MBA"],
        ["msc-publichealth-search", "MSc Epidemiology"],
    ];
    const statuses = ["received", "in_review", "in_review", "offer", "received", "rejected", "withdrawn"];
    const countries = ["NL", "DE", "IN", "NL", "BE", "IT", "NL", "TR", "ID", "GR", "NL"];
    const applications = [];
    for (let n = 0; n < 246; n++) {
        const day = days[(n * 11 + 4) % days.length];
        const [code, programme] = pattern[(n * 5) % pattern.length];
        const campaign = campaigns.filter(c => c.utmCampaign === code)[0];
        // Nobody can come through a campaign that has not started yet
        const utmCampaign = campaign && day < campaign.startDate ? null : code;
        applications.push({
            submittedAt: day + "T" + two(7 + ((n * 5) % 15)) + ":" + two((n * 23) % 60) + ":00Z",
            programme,
            degreeLevel: programme.slice(0, 3) === "BSc" ? "bachelor" : "master",
            status: statuses[(n * 3) % statuses.length],
            country: countries[(n * 4) % countries.length],
            utmCampaign,
        });
    }
    applications.sort((a, b) => (a.submittedAt < b.submittedAt ? -1 : a.submittedAt > b.submittedAt ? 1 : 0));
    const numbered = applications.map((a, i) => ({ id: "A26-" + (10040 + i * 3), ...a }));

    const checkDates = (from, to) => {
        if (!from || !to || from > to) throw new Error("Both dates are needed, and the first must not be after the second");
    };
    return {
        listAdCampaigns({ degreeLevel }) {
            return { campaigns: campaigns.filter(c => !degreeLevel || c.degreeLevel === degreeLevel) };
        },
        getCampaignTotals({ campaignId, from, to }) {
            const i = campaigns.map(c => c.id).indexOf(campaignId);
            if (i < 0) throw new Error("Unknown campaign: " + campaignId);
            checkDates(from, to);
            let cents = 0;
            days.forEach((day, d) => {
                if (day >= from && day <= to) cents += Math.round(daySpend(i, d) * 100);
            });
            const clicks = Math.round(cents / [92, 410, 105, 64, 88, 455, 58, 520, 61, 97, 380][i]);
            return { campaignId, from, to, spend: cents / 100, impressions: clicks * (38 + i * 4), clicks };
        },
        listApplications({ submittedFrom, submittedTo, degreeLevel, page = 1 }) {
            checkDates(submittedFrom, submittedTo);
            const found = numbered.filter(a => {
                const day = a.submittedAt.slice(0, 10);
                return day >= submittedFrom && day <= submittedTo && (!degreeLevel || a.degreeLevel === degreeLevel);
            });
            return {
                applications: found.slice((page - 1) * 50, page * 50),
                page,
                pageCount: Math.ceil(found.length / 50),
                totalCount: found.length,
            };
        },
    };
}
