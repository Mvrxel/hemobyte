(now) => {
    const me = { name: "Aoife Brennan", email: "aoife.brennan@heritage-office.example" };
    const person = (name, email) => ({ name, email: email + "@heritage-office.example" });
    const fergal = person("Fergal Dunne", "fergal.dunne");
    const niamh = person("Niamh Corrigan", "niamh.corrigan");
    const declan = person("Declan Roche", "declan.roche");
    const grainne = person("Gráinne Tighe", "grainne.tighe");
    const event = (id, title, day, start, end, organizer, attendeeCount, myResponse, more) => ({
        id, title, start: day + "T" + start + ":00+00:00", end: day + "T" + end + ":00+00:00", allDay: false,
        organizer, isOrganizer: organizer === me, attendeeCount, myResponse,
        visibility: "normal", status: "confirmed", ...more,
    });
    const events = [
        event("mtg_7hq01", "Archives team stand-up", "2026-02-10", "09:00", "09:15", me, 6, null),
        event("mtg_7hq02", "Reading room opening hours", "2026-02-10", "11:00", "12:00", niamh, 5, "accepted"),

        event("mtg_7hr11", "Archives team stand-up", "2026-02-11", "09:00", "09:15", me, 6, null),
        event("mtg_7hr12", "Procurement board", "2026-02-11", "10:00", "11:00", fergal, 8, "accepted"),
        event("mtg_7hr13", "Focus: annual report", "2026-02-11", "11:30", "12:30", me, 0, null),
        event("mtg_7hr14", "Dentist", "2026-02-11", "13:00", "13:45", me, 0, null, { visibility: "private" }),
        event("mtg_7hr15", "Demo: archive storage system", "2026-02-11", "14:00", "15:00", declan, 9, "tentative"),
        event("mtg_7hr16", "One-to-one Aoife / Ciarán", "2026-02-11", "15:30", "16:00", me, 1, null),
        event("mtg_7hr17", "Website migration check", "2026-02-11", "16:00", "16:30", declan, 4, "accepted", { status: "cancelled" }),

        {
            ...event("mtg_7hs20", "Mam's birthday", "2026-02-12", "00:00", "00:00", me, 0, null, { visibility: "private" }),
            end: "2026-02-13T00:00:00+00:00", allDay: true,
        },
        event("mtg_7hs21", "Archives team stand-up", "2026-02-12", "09:00", "09:15", me, 6, null),
        event("mtg_7hs22", "Data governance group", "2026-02-12", "09:30", "10:30", niamh, 11, "needsAction"),
        event("mtg_7hs23", "Interview: Records Officer", "2026-02-12", "11:00", "12:00", me, 3, null),
        event("mtg_7hs24", "Lunch with Sinéad", "2026-02-12", "12:30", "13:30", me, 1, null, { visibility: "private" }),
        event("mtg_7hs25", "Budget review Q1", "2026-02-12", "14:00", "15:00", fergal, 5, "accepted"),
        event("mtg_7hs26", "All-staff briefing", "2026-02-12", "15:00", "16:00", grainne, 140, "declined"),

        event("mtg_7ht31", "Archives team stand-up", "2026-02-13", "09:00", "09:15", me, 6, null),
        event("mtg_7ht32", "Accessibility audit: findings", "2026-02-13", "10:00", "11:00", grainne, 7, "accepted"),
        event("mtg_7ht33", "Loans policy: drafting session", "2026-02-13", "11:15", "12:30", me, 4, null),
        event("mtg_7ht34", "Focus: inbox", "2026-02-13", "13:00", "14:00", me, 0, null),
        event("mtg_7ht35", "Union consultation", "2026-02-13", "14:30", "15:30", niamh, 6, "tentative"),
        event("mtg_7ht36", "Exhibition loan forms", "2026-02-13", "16:00", "16:30", me, 2, null, { status: "cancelled" }),

        event("mtg_7hw41", "Archives team stand-up", "2026-02-16", "09:00", "09:15", me, 6, null),
        event("mtg_7hw42", "Management meeting", "2026-02-16", "10:00", "11:30", grainne, 9, "accepted"),
    ];
    // These answer "busy" the first time
    const busy = { mtg_7hs21: true, mtg_7hs25: true, mtg_7ht35: true };
    const find = eventId => {
        const found = events.find(e => e.id === eventId);
        if (!found) throw new Error("Event not found: " + eventId);
        return found;
    };
    const checkBusy = eventId => {
        if (busy[eventId]) {
            busy[eventId] = false;
            throw new Error("Service busy, please try again");
        }
    };
    return {
        listEvents({ from, to, pageToken }) {
            const first = pageToken ? Number(pageToken.slice(2)) : 0;
            const found = events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to);
            return {
                events: found.slice(first, first + 8).map(e => ({ ...e })),
                nextPageToken: first + 8 < found.length ? "p-" + (first + 8) : null,
            };
        },
        cancelEvent({ eventId, note }) {
            const e = find(eventId);
            if (!e.isOrganizer) throw new Error("Only the host can cancel event " + eventId);
            if (e.status === "cancelled") throw new Error("Event is already cancelled: " + eventId);
            checkBusy(eventId);
            e.status = "cancelled";
            return { id: eventId, status: "cancelled" };
        },
        respondToEvent({ eventId, response, note }) {
            const e = find(eventId);
            if (e.isOrganizer) throw new Error("You are the host of event " + eventId);
            if (e.status === "cancelled") throw new Error("Event is cancelled: " + eventId);
            if (["accepted", "tentative", "declined"].indexOf(response) < 0) throw new Error("Unknown response: " + response);
            checkBusy(eventId);
            e.myResponse = response;
            return { id: eventId, myResponse: response };
        },
    };
}
