(now) => {
    const colleague = (name, email, title, office, deskPhone, mobilePhone) =>
        ({ name, email: email + "@cityrecords.example", title, office, deskPhone, mobilePhone });
    const me = colleague("Marcus Feldt", "mfeldt", "Senior Counsel", "14-220", "+12125550121", "+12125550171");
    const colleagues = [
        me,
        colleague("Denise Okonkwo-Hale", "dokonkwohale", "Director of Records Management", "11-104", "+12125550115", "+12125550148"),
        colleague("Alan Pruitt", "apruitt", "Budget Officer", "9-031", "+12125550133", "+12125550152"),
        colleague("Rosalind Vega", "rvega", "Deputy General Counsel", "14-201", "+12125550102", "+12125550166"),
        colleague("Tyrell Booker", "tbooker", "Paralegal", "14-218", "+12125550127", null),
        colleague("Mei-Ling Zhou", "mzhou", "FOIL Officer", "11-117", null, "+12125550159"),
    ];
    const event = (id, title, day, start, end, location, videoLink, email, myResponse, status = "confirmed") => {
        const who = colleagues.find(c => c.email === email + "@cityrecords.example");
        return {
            id, title,
            start: day + "T" + start + ":00-05:00", end: day + "T" + end + ":00-05:00",
            allDay: false, location, videoLink,
            organizer: { name: who.name, email: who.email }, myResponse, status,
        };
    };
    const video = code => "https://meet.cityrecords.example/" + code;
    const events = [
        event("e7f201", "Counsel staff meeting", "2026-11-17", "09:30", "10:15", "14-200", null, "rvega", "accepted"),
        event("e7f233", "Records request backlog", "2026-11-17", "15:00", "15:45", null, video("kpd-41x"), "mzhou", "accepted"),
        {
            id: "e7f240", title: "Open enrollment ends Friday", start: "2026-11-18T00:00:00-05:00", end: "2026-11-19T00:00:00-05:00",
            allDay: true, location: null, videoLink: null,
            organizer: { name: "Rosalind Vega", email: "rvega@cityrecords.example" }, myResponse: "needsAction", status: "confirmed",
        },
        event("e7f251", "Check-in with Tyrell", "2026-11-18", "09:00", "09:30", "14-220", null, "mfeldt", "organizer"),
        event("e7f255", "Hearing: Delancey Holdings", "2026-11-18", "11:00", "14:00", "60 Centre Street, Room 418", null, "mfeldt", "organizer"),
        event("e7f262", "Budget touchpoint", "2026-11-18", "15:00", "15:30", null, video("qrs-08b"), "apruitt", "accepted", "cancelled"),
        event("e7f268", "Records retention policy, second draft", "2026-11-18", "15:00", "16:00", "11-100", video("tuv-77m"), "dokonkwohale", "accepted"),
        event("e7f270", "Litigation holds: weekly review", "2026-11-18", "16:30", "17:00", "14-201", null, "rvega", "tentative"),
        event("e7f281", "Interview: paralegal candidate", "2026-11-19", "15:00", "15:45", "14-200", null, "rvega", "accepted"),
    ];
    let sent = 0;
    return {
        getMyProfile() {
            return { ...me };
        },
        listMyEvents({ date }) {
            return { events: events.filter(e => e.start.slice(0, 10) === date) };
        },
        getColleague({ email }) {
            const found = colleagues.find(c => c.email === email.toLowerCase());
            if (!found) throw new Error("No colleague with the address " + email);
            return { ...found };
        },
        sendTextMessage({ to, text }) {
            if (!/^\+\d{8,15}$/.test(to)) throw new Error("Not a phone number in E.164 form: " + to);
            if (!text) throw new Error("The text is empty");
            if (text.length > 160) throw new Error("The text is longer than 160 characters");
            if (colleagues.some(c => c.deskPhone === to)) throw new Error("This number cannot receive text messages: " + to);
            sent++;
            return { messageId: "sms-" + (90310 + sent), status: "queued" };
        },
    };
}
