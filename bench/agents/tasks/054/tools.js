(now) => {
    const rows = [
        ["all-staff", "2026-10-05T14:02:00Z", ["official"], 1240],
        ["canteen", "2026-10-06T06:45:00Z", [], 688],
        ["desk-culture", "2026-10-05T16:31:00Z", ["newsroom"], 41],
        ["desk-sports", "2026-10-05T21:17:00Z", ["newsroom"], 57],
        ["help-it", "2026-10-06T08:11:00Z", ["official"], 903],
        ["news-morning", "2026-10-06T05:58:00Z", ["newsroom"], 64],
        ["proj-accessibility-subtitles", "2026-09-28T11:20:00Z", [], 18],
        ["proj-archive-digitisation", "2026-05-19T09:14:00Z", ["keep"], 23],
        ["proj-audio-guidelines", "2026-03-03T13:40:00Z", [], 11],
        ["proj-ballot-night-2025", "2025-11-14T10:05:00Z", ["newsroom"], 76],
        ["proj-brand-refresh", "2026-10-02T12:48:00Z", ["marketing"], 29],
        ["proj-budget-tool-switch", "2026-06-30T13:41:00Z", ["finance"], 14],
        ["proj-canteen-app", "2026-01-22T08:33:00Z", [], 9],
        ["proj-christmas-show-2024", "2025-01-10T15:00:00Z", [], 38],
        ["proj-cloud-playout", "2026-10-05T15:22:00Z", ["tech"], 33],
        ["proj-coprod-winter-series", "2026-04-08T10:27:00Z", [], 26],
        ["proj-data-warehouse", "2026-07-01T07:12:00Z", ["tech"], 17],
        ["proj-door-system", "2025-12-09T14:55:00Z", ["facilities"], 8],
        ["proj-election-graphics", "2026-09-17T17:03:00Z", ["newsroom"], 22],
        ["proj-festival-2025", "2025-08-27T19:36:00Z", ["keep", "marketing"], 48],
        ["proj-festival-2026", "2026-08-30T20:10:00Z", ["marketing"], 52],
        ["proj-fleet-leasing", "2026-02-26T09:50:00Z", ["finance"], 7],
        ["proj-gdpr-cookie-banner", "2026-06-12T12:15:00Z", ["legal"], 13],
        ["proj-hr-portal", "2026-05-05T08:08:00Z", [], 19],
        ["proj-intercom-studio-4", "2026-06-23T16:44:00Z", ["tech"], 10],
        ["proj-intranet-search", "2026-09-30T10:29:00Z", ["tech"], 15],
        ["proj-kids-app", "2026-04-21T11:52:00Z", [], 21],
        ["proj-lighting-led", "2026-03-30T07:19:00Z", ["facilities"], 12],
        ["proj-local-news-hub", "2026-10-05T18:40:00Z", ["newsroom"], 44],
        ["proj-mobile-journalism", "2026-06-04T13:07:00Z", ["newsroom"], 31],
        ["proj-music-rights-db", "2026-01-15T10:00:00Z", ["legal", "keep"], 16],
        ["proj-newsroom-chairs", "2026-02-03T15:21:00Z", ["facilities"], 6],
        ["proj-office-move-harbour", "2026-05-29T14:38:00Z", ["facilities"], 72],
        ["proj-old-website", "2024-06-18T09:00:00Z", ["tech"], 27],
        ["proj-podcast-studio", "2026-09-09T09:09:00Z", [], 20],
        ["proj-printer-contract", "2025-10-20T11:11:00Z", ["finance"], 5],
        ["proj-quiz-show-pilot", "2026-06-18T17:55:00Z", [], 34],
        ["proj-radio-app-v5", "2026-10-01T13:33:00Z", ["tech"], 37],
        ["proj-satellite-uplink", "2026-03-12T06:24:00Z", ["tech"], 9],
        ["proj-ski-worldcup", "2026-03-24T18:12:00Z", ["newsroom"], 49],
        ["proj-solar-roof", "2026-08-03T10:46:00Z", ["facilities"], 11],
        ["proj-summer-concerts-2025", "2025-09-02T08:27:00Z", ["marketing"], 40],
        ["proj-ticketing", "2026-05-12T12:59:00Z", [], 14],
        ["proj-travel-policy", "2026-04-29T09:31:00Z", ["finance"], 8],
        ["proj-voice-cloning-policy", "2026-09-22T14:14:00Z", ["legal"], 25],
        ["proj-weather-studio", "2026-06-09T05:47:00Z", ["tech"], 28],
        ["proj-wifi-upgrade", "2026-01-30T16:16:00Z", ["tech"], 13],
        ["project-office", "2026-03-10T10:10:00Z", ["official"], 12],
        ["random", "2026-10-05T19:59:00Z", [], 811],
        ["social-running", "2026-05-30T07:25:00Z", [], 36],
        ["studio-bookings", "2026-10-06T07:30:00Z", ["official"], 208],
        ["works-council", "2026-09-29T12:00:00Z", ["keep", "official"], 1190],
    ];
    const archivedBefore = ["proj-christmas-show-2024", "proj-old-website"];
    const shared = ["proj-coprod-winter-series", "proj-satellite-uplink", "proj-weather-studio", "proj-festival-2026"];
    const ownedByOthers = ["proj-coprod-winter-series", "proj-satellite-uplink"];
    const topics = { "help-it": "Broken laptop? Ask here.", "proj-ticketing": "New ticket shop for studio audiences", "proj-hr-portal": "Launch planned for May", "canteen": "Menu of the day" };

    const channels = rows.map(([name, lastMessageAt, labels, memberCount], i) => ({
        id: "C0" + (7310 + i * 13),
        name,
        topic: topics[name] || null,
        labels,
        memberCount,
        isShared: shared.indexOf(name) >= 0,
        isArchived: archivedBefore.indexOf(name) >= 0,
        createdAt: (name.indexOf("2024") >= 0 || name === "proj-old-website" ? "2024-02-" : "2025-06-") + (10 + i % 18) + "T09:00:00Z",
        lastMessageAt,
    }));

    let postCalls = 0;
    let archiveCalls = 0;
    let posted = 0;
    const find = channelId => {
        const channel = channels.filter(c => c.id === channelId)[0];
        if (!channel) throw new Error("channel_not_found");
        return channel;
    };

    return {
        listChannels({ namePrefix = "", includeArchived = false, cursor } = {}) {
            const found = channels.filter(c => c.name.indexOf(namePrefix) === 0 && (includeArchived || !c.isArchived) && (!cursor || c.name > cursor));
            const page = found.slice(0, 25).map(c => ({ ...c, labels: [...c.labels] }));
            return { channels: page, nextCursor: found.length > 25 ? page[24].name : null };
        },
        postMessage({ channelId, text }) {
            postCalls++;
            if (postCalls === 4 || postCalls === 17) throw new Error("service_unavailable");
            const channel = find(channelId);
            if (channel.isArchived) throw new Error("channel_is_archived");
            if (!text) throw new Error("no_text");
            posted++;
            channel.lastMessageAt = "2026-10-06T08:20:00Z";
            return { messageId: "M" + (88200 + posted), postedAt: channel.lastMessageAt };
        },
        archiveChannel({ channelId }) {
            archiveCalls++;
            if (archiveCalls === 2 || archiveCalls === 11 || archiveCalls === 12) throw new Error("service_unavailable");
            const channel = find(channelId);
            if (ownedByOthers.indexOf(channel.name) >= 0) throw new Error("not_allowed");
            channel.isArchived = true;
            return { channelId, isArchived: true };
        },
    };
}
