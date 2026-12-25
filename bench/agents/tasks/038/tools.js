(now) => {
    const clients = [
        { id: "cl_101", name: "Hargreave Joinery Ltd", contactEmails: ["tom@hargreavejoinery.co.uk", "lisa@hargreavejoinery.co.uk"], hourlyRate: 96, billingAddress: "Unit 4, Kirkstall Mills, Leeds LS5 3QE", paymentTermsDays: 14, archived: false },
        { id: "cl_102", name: "Bluebell Nurseries", contactEmails: ["farah.iqbal@bluebellnurseries.org.uk", "office@bluebellnurseries.org.uk"], hourlyRate: 80, billingAddress: "22 Grove Lane, Leeds LS6 2AP", paymentTermsDays: 30, archived: false },
        { id: "cl_103", name: "Northgate Dental Practice", contactEmails: ["s.whitcombe@northgatedental.co.uk"], hourlyRate: 120, billingAddress: "9 Northgate, Wakefield WF1 3AD", paymentTermsDays: 14, archived: false },
        { id: "cl_104", name: "Priestley Catering", contactEmails: ["dawn@priestleycatering.co.uk"], hourlyRate: 64, billingAddress: "81 Otley Road, Shipley BD18 2BJ", paymentTermsDays: 14, archived: true },
        { id: "cl_105", name: "Otley Road Vets", contactEmails: ["j.mistry@otleyroadvets.co.uk", "reception@otleyroadvets.co.uk"], hourlyRate: 88, billingAddress: "140 Otley Road, Leeds LS16 5JX", paymentTermsDays: 30, archived: false },
        { id: "cl_106", name: "Calder Print Co-op", contactEmails: ["mags@calderprint.coop", "yusuf@calderprint.coop"], hourlyRate: 72, billingAddress: "The Old Dye Works, Hebden Bridge HX7 8AD", paymentTermsDays: 30, archived: false },
        { id: "cl_107", name: "Marsden & Finch Architects", contactEmails: ["eleanor.finch@marsdenfinch.co.uk"], hourlyRate: 112, billingAddress: "3 Park Square East, Leeds LS1 2NE", paymentTermsDays: 14, archived: false },
    ];
    const names = {
        "tom@hargreavejoinery.co.uk": "Tom Hargreave", "lisa@hargreavejoinery.co.uk": "Lisa Hargreave",
        "farah.iqbal@bluebellnurseries.org.uk": "Farah Iqbal", "s.whitcombe@northgatedental.co.uk": "Simon Whitcombe",
        "j.mistry@otleyroadvets.co.uk": "Jaya Mistry", "mags@calderprint.coop": "Mags Doyle", "yusuf@calderprint.coop": "Yusuf Karim",
        "eleanor.finch@marsdenfinch.co.uk": "Eleanor Finch", "neil@crossleyaccounts.co.uk": "Neil Crossley",
        "bernadette.shaw@coachsupervision.org": "Bernadette Shaw",
    };
    // day, start, end, title, location, guests, then for cancelled ones: when and by whom
    const rows = [
        ["2026-10-29", "10:00", "11:00", "Coaching Tom", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk"]],
        ["2026-10-30", "13:00", "14:10", "Practice managers' session", "9 Northgate", ["s.whitcombe@northgatedental.co.uk"]],
        ["2026-11-02", "09:30", "10:35", "Coaching Tom", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk"]],
        ["2026-11-02", "14:00", "15:00", "Farah: planning the merger of two sites", "Zoom", ["farah.iqbal@bluebellnurseries.org.uk"]],
        ["2026-11-03", "11:00", "12:20", "Simon 1:1", "9 Northgate", ["s.whitcombe@northgatedental.co.uk"]],
        ["2026-11-04", "08:30", "09:15", "Neil, quarter figures", "Phone", ["neil@crossleyaccounts.co.uk"]],
        ["2026-11-04", "13:00", "14:30", "Team day prep", "Hebden Bridge", ["mags@calderprint.coop", "yusuf@calderprint.coop"]],
        ["2026-11-05", "10:00", "10:50", "Jaya: new rota", "Zoom", ["j.mistry@otleyroadvets.co.uk"]],
        ["2026-11-06", "09:00", "10:00", "Eleanor 1:1", "Park Square", ["eleanor.finch@marsdenfinch.co.uk"], "2026-11-03T12:14:00+00:00", "guest"],
        ["2026-11-06", "12:00", "13:00", "Swim", null, []],
        ["2026-11-09", "09:30", "10:30", "Coaching Tom", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk"]],
        ["2026-11-09", "15:00", "16:10", "Supervision", "Zoom", ["bernadette.shaw@coachsupervision.org"]],
        ["2026-11-10", "10:00", "13:00", "Team day", "The Old Dye Works", ["mags@calderprint.coop", "yusuf@calderprint.coop"]],
        ["2026-11-11", "14:00", "14:40", "Lisa: feedback talks", "Phone", ["lisa@hargreavejoinery.co.uk"]],
        ["2026-11-12", "14:00", "15:30", "Farah + deputies", "22 Grove Lane", ["farah.iqbal@bluebellnurseries.org.uk", "office@bluebellnurseries.org.uk"], "2026-11-11T16:40:00+00:00", "guest"],
        ["2026-11-13", "09:00", "10:25", "Eleanor 1:1", "Park Square", ["eleanor.finch@marsdenfinch.co.uk"]],
        ["2026-11-13", "11:30", "12:00", "Boiler service", "Home", []],
        ["2026-11-16", "09:30", "10:45", "Coaching Tom", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk"]],
        ["2026-11-16", "13:30", "14:35", "Jaya 1:1", "140 Otley Road", ["j.mistry@otleyroadvets.co.uk"]],
        ["2026-11-17", "11:00", "12:00", "Simon 1:1", "9 Northgate", ["s.whitcombe@northgatedental.co.uk"], "2026-11-17T07:55:00+00:00", "owner"],
        ["2026-11-18", "10:00", "10:20", "Mags, quick call about the team day", "Phone", ["mags@calderprint.coop"]],
        ["2026-11-18", "16:00", "17:15", "Farah 1:1", "Zoom", ["farah.iqbal@bluebellnurseries.org.uk"]],
        ["2026-11-19", "09:00", "12:00", "Leeds Coaches breakfast", "The Tetley", ["hello@leedscoaches.example"]],
        ["2026-11-20", "11:00", "12:35", "Simon 1:1 (instead of the 17th)", "9 Northgate", ["s.whitcombe@northgatedental.co.uk"]],
        ["2026-11-23", "09:30", "10:30", "Coaching Tom", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk"], "2026-11-20T10:02:00+00:00", "guest"],
        ["2026-11-24", "11:00", "12:00", "Jaya 1:1", "140 Otley Road", ["j.mistry@otleyroadvets.co.uk"], "2026-11-24T08:05:00+00:00", "guest"],
        ["2026-11-25", "14:00", "15:05", "Farah 1:1", "Zoom", ["farah.iqbal@bluebellnurseries.org.uk"]],
        ["2026-11-26", "10:00", "11:45", "Partners' meeting, moderated", "Park Square", ["eleanor.finch@marsdenfinch.co.uk"]],
        ["2026-11-27", "09:00", "09:50", "Yusuf 1:1", "Zoom", ["yusuf@calderprint.coop"]],
        ["2026-11-30", "09:30", "10:40", "Coaching Tom and Lisa", "Kirkstall Mills", ["tom@hargreavejoinery.co.uk", "lisa@hargreavejoinery.co.uk"]],
        ["2026-11-30", "15:00", "15:45", "Simon, wrap-up", "Phone", ["s.whitcombe@northgatedental.co.uk"]],
        ["2026-12-01", "10:00", "11:00", "Jaya 1:1", "140 Otley Road", ["j.mistry@otleyroadvets.co.uk"]],
        ["2026-12-03", "14:00", "15:00", "Farah 1:1", "Zoom", ["farah.iqbal@bluebellnurseries.org.uk"]],
    ];
    const events = rows.map(([day, start, end, title, location, guests, cancelledAt = null, cancelledBy = null], i) => ({
        id: "evt_" + (40210 + i * 7),
        title,
        start: day + "T" + start + ":00+00:00",
        end: day + "T" + end + ":00+00:00",
        location,
        attendees: guests.map(email => ({ email, name: names[email] || null, response: cancelledBy === "guest" ? "declined" : "accepted" })),
        status: cancelledAt ? "cancelled" : "confirmed",
        cancelledAt,
        cancelledBy,
    }));
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        listEvents({ from, to, pageToken }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            if (pageToken && !/^after_\d+$/.test(pageToken)) throw new Error("Unknown pageToken");
            const skip = pageToken ? Number(pageToken.slice(6)) : 0;
            const found = events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to);
            return { events: found.slice(skip, skip + 20), nextPageToken: skip + 20 < found.length ? "after_" + (skip + 20) : null };
        },
        listClients() {
            return { clients };
        },
    };
}
