(now) => {
    const me = { name: "Niamh Corrigan", email: "niamh@corrigandesign.ie" };
    const events = [
        {
            id: "ev_7h20a", title: "Invoice run", start: "2026-10-06T09:00:00+01:00", end: "2026-10-06T10:00:00+01:00", allDay: false,
            location: null, description: null, organizer: me, myResponse: "accepted", reminderMinutes: 10,
        },
        {
            id: "ev_7h22c", title: "Portfolio review with Sorcha", start: "2026-10-06T15:00:00+01:00", end: "2026-10-06T15:45:00+01:00", allDay: false,
            location: "https://meet.google.com/bwd-ykrs-fqa", description: null,
            organizer: { name: "Sorcha Devane", email: "sorcha.devane@gmail.com" }, myResponse: "accepted", reminderMinutes: 10,
        },
        {
            id: "ev_7h31b", title: "Green bin out", start: "2026-10-07T00:00:00+01:00", end: "2026-10-08T00:00:00+01:00", allDay: true,
            location: null, description: null, organizer: me, myResponse: "accepted", reminderMinutes: null,
        },
        {
            id: "ev_7h31f", title: "Harbour Lane weekly check-in", start: "2026-10-07T09:00:00+01:00", end: "2026-10-07T09:20:00+01:00", allDay: false,
            location: null,
            description: "Quick round: what's done, what's stuck.\n\nBoard: https://trello.com/b/x81LqPzd/harbour-lane-site\n\nJoin with Google Meet: https://meet.google.com/qzr-hvbn-tpk\nOr dial: (IE) +353 1 555 0142 PIN: 881 204 337#",
            organizer: { name: "Declan Roche", email: "declan@harbourlane.ie" }, myResponse: "accepted", reminderMinutes: 10,
        },
        {
            id: "ev_7h33a", title: "Dentist, Dr Quigley", start: "2026-10-07T10:00:00+01:00", end: "2026-10-07T10:30:00+01:00", allDay: false,
            location: "14 Rathmines Road Lower, Dublin 6", description: "Moved to November? Ring 01 555 0178 before 9.",
            organizer: me, myResponse: "accepted", reminderMinutes: 60,
        },
        {
            id: "ev_7h340", title: "Logo feedback, Tully & Sons", start: "2026-10-07T11:00:00+01:00", end: "2026-10-07T11:45:00+01:00", allDay: false,
            location: null,
            description: "Gerard Tully is inviting you to a scheduled Zoom meeting.\n\nTopic: Logo feedback\nTime: Oct 7, 2026 11:00 AM Dublin\n\nJoin Zoom Meeting\nhttps://us06web.zoom.us/j/84512207733?pwd=Qk1vTzJ4b0RwN2x5\n\nMeeting ID: 845 1220 7733\nPasscode: 310664\n\nFind your local number: https://us06web.zoom.us/u/kbR2nXw0fP",
            organizer: { name: "Gerard Tully", email: "gerard@tullyandsons.ie" }, myResponse: "accepted", reminderMinutes: 15,
        },
        {
            id: "ev_7h35d", title: "Lunch with Aoife", start: "2026-10-07T12:45:00+01:00", end: "2026-10-07T13:45:00+01:00", allDay: false,
            location: "Brother Hubbard, Capel Street", description: "Menu: https://brotherhubbard.example/menu",
            organizer: { name: "Aoife Brennan", email: "aoife.brennan@outlook.com" }, myResponse: "tentative", reminderMinutes: 30,
        },
        {
            id: "ev_7h36e", title: "Accessibility audit: results", start: "2026-10-07T14:00:00+01:00", end: "2026-10-07T15:00:00+01:00", allDay: false,
            location: "Microsoft Teams Meeting",
            description: "Hi all,\nreport is attached, we'll go through the ten most urgent points.\nFiona\n________________________________________\nMicrosoft Teams meeting\nJoin on your computer, mobile app or room device\nhttps://teams.microsoft.com/l/meetup-join/19%3ameeting_ZDg2YjQ1NzMtOTFh%40thread.v2/0?context=%7b%22Tid%22%3a%225f1c%22%7d\nMeeting ID: 392 018 554 27\nPasscode: hX7rLe\n________________________________________",
            organizer: { name: "Fiona Haskett", email: "f.haskett@clearpathaudit.ie" }, myResponse: "accepted", reminderMinutes: 15,
        },
        {
            id: "ev_7h370", title: "Webinar: Selling design retainers", start: "2026-10-07T15:00:00+01:00", end: "2026-10-07T16:00:00+01:00", allDay: false,
            location: "https://us02web.zoom.us/j/86700413925", description: "You are registered! Slides will be shared afterwards.",
            organizer: { name: "Freelance Guild", email: "events@freelanceguild.example" }, myResponse: "declined", reminderMinutes: 15,
        },
        {
            id: "ev_7h372", title: "Kick-off Fennelly's Bakery website", start: "2026-10-07T16:00:00+01:00", end: "2026-10-07T17:00:00+01:00", allDay: false,
            location: "https://us02web.zoom.us/j/81934406218?pwd=bWl4ZXJib3dsMDc",
            description: "Agenda and photos: https://docs.google.com/document/d/1nT7bakeryKickoff/edit",
            organizer: me, myResponse: "accepted", reminderMinutes: 10,
        },
        {
            id: "ev_7h37c", title: "Physio", start: "2026-10-07T17:30:00+01:00", end: "2026-10-07T18:00:00+01:00", allDay: false,
            location: "Portobello Physio, Richmond Street South", description: "To change your appointment go to https://portobellophysio.example/booking/55281",
            organizer: me, myResponse: "accepted", reminderMinutes: 60,
        },
        {
            id: "ev_7h38b", title: "Book club: The Bee Sting", start: "2026-10-07T20:00:00+01:00", end: "2026-10-07T21:30:00+01:00", allDay: false,
            location: "Online",
            description: "<p>We're online this time because Maeve has a cold.</p><p><a href=\"https://meet.google.com/hxs-pumd-woe\">Click here to join</a></p><p>Next month: at Ciara's.</p>",
            organizer: { name: "Ciara Nolan", email: "ciara.nolan@gmail.com" }, myResponse: "needsAction", reminderMinutes: null,
        },
        {
            id: "ev_7h402", title: "Harbour Lane: copy workshop", start: "2026-10-08T10:00:00+01:00", end: "2026-10-08T12:00:00+01:00", allDay: false,
            location: "https://meet.google.com/qzr-hvbn-tpk", description: null,
            organizer: { name: "Declan Roche", email: "declan@harbourlane.ie" }, myResponse: "accepted", reminderMinutes: 10,
        },
    ];
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            return { events: events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to) };
        },
    };
}
