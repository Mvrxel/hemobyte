(now) => {
    // names, address, smallest size, spread of the size, subjects
    const senders = [
        [["Martin Kolar"], "martin.kolar@severtrans.example", 240000, 5200000, ["RE: Bridge inspection plan", "Minutes of the site meeting", "Photos from Tuesday"]],
        [["Scanner 3rd floor"], "scan-3f@severtrans.example", 4100000, 7300000, ["Scanned document", "Scanned document (2)"]],
        [["ProjectHub", "Lenka Sykora (ProjectHub)", "Tomas Benes (ProjectHub)"], "notifications@projecthub.example", 38000, 41000, ["New comment on task 4412", "Task assigned to you", "Weekly digest"]],
        [["Jitka Novotna"], "jitka.novotna@severtrans.example", 7900000, 9800000, ["Poster drafts open day", "Brochure, new version", "Pictures for the intranet"]],
        [["Petr Hajek"], "petr.hajek@severtrans.example", 900000, 3300000, ["Budget track renewal", "Slides for Thursday", "Contract draft"]],
        [["Geodesy Office Brno"], "data@geodesybrno.example", 15200000, 7100000, ["Survey data section 12", "Survey data section 14"]],
        [["Rail Business Weekly"], "news@railweekly.example", 310000, 160000, ["Your weekly rail news"]],
        [["HR Services"], "hr@severtrans.example", 120000, 420000, ["Payslip", "Changes to the travel policy"]],
        [["TravelDesk Booking"], "bookings@traveldesk.example", 260000, 210000, ["Your ticket to Ostrava", "Hotel confirmation"]],
        [["Simona Bartosova"], "simona.bartosova@severtrans.example", 2300000, 5600000, ["Drawings platform 2", "Site photos", "Drawings signal box"]],
        [["IT Service Desk", "IT Service Desk (no reply)"], "it-service@severtrans.example", 22000, 35000, ["Your mailbox is almost full", "Ticket closed"]],
        [["Canteen"], "canteen@severtrans.example", 880000, 240000, ["Menu of the week"]],
        [["Ondrej Vlcek"], "ondrej.vlcek@severtrans.example", 300000, 1500000, ["Shift plan", "Question about the crane"]],
        [["Signaltec Sales"], "offers@signaltec.example", 5400000, 2900000, ["Offer for level crossing parts", "Catalogue autumn"]],
    ];
    const pattern = [2, 3, 6, 0, 4, 1, 2, 9, 10, 0, 12, 2, 11, 4, 7, 1, 13, 2, 9, 0, 3, 8, 5];
    const two = n => (n < 10 ? "0" : "") + n;

    const messages = [];
    let usedBytes = 0;
    for (let i = 0; i < 238; i++) {
        const [names, address, base, spread, subjects] = senders[pattern[i % pattern.length]];
        const own = pattern[i % pattern.length] === 0;
        const day = 28 - (i + 12) % 28;
        const month = 9 - Math.floor((i + 12) / 28);
        const sizeBytes = base + (i * 7919 * 131) % spread;
        usedBytes += sizeBytes;
        messages.push({
            id: "m" + (61873 - i * 7),
            folder: own ? "sent" : i % 19 === 7 ? "deleted" : i > 60 && i % 3 === 0 ? "archive" : "inbox",
            from: { name: names[i % names.length], address },
            subject: subjects[i % subjects.length],
            receivedAt: "2026-" + two(month) + "-" + two(day) + "T" + two(6 + i % 11) + ":" + two((i * 17) % 60) + ":00Z",
            sizeBytes,
            attachmentCount: sizeBytes > 600000 ? 1 + i % 3 : 0,
            isRead: own || i % 8 !== 3,
        });
    }

    return {
        getMailbox() {
            return { ownerName: "Martin Kolar", address: "martin.kolar@severtrans.example", usedBytes, quotaBytes: 1073741824 };
        },
        listMessages({ folder, page = 1 } = {}) {
            const found = messages.filter(m => !folder || m.folder === folder);
            return { messages: found.slice((page - 1) * 100, page * 100), total: found.length, nextPage: page * 100 < found.length ? page + 1 : null };
        },
    };
}
