(now) => {
    const people = [
        { id: "usr_201", name: "Sanne de Wit", email: "sanne.dewit@atelierkade.example", jobTitle: "Project lead", calendarId: "cal_sanne" },
        { id: "usr_202", name: "Femke Bakker", email: "femke.bakker@atelierkade.example", jobTitle: "Exhibition designer", calendarId: "cal_femke" },
        { id: "usr_203", name: "Joris van Dam", email: "joris.vandam@atelierkade.example", jobTitle: "Architect", calendarId: "cal_joris_vd" },
        { id: "usr_204", name: "Joris Peeters", email: "joris.peeters@atelierkade.example", jobTitle: "Model maker", calendarId: "cal_joris_p" },
        { id: "usr_205", name: "Lotte Visser", email: "lotte.visser@atelierkade.example", jobTitle: "Graphic designer", calendarId: "cal_lotte" },
        { id: "usr_206", name: "Bram Smit", email: "bram.smit@atelierkade.example", jobTitle: "Finance", calendarId: "cal_bram" },
        { id: "usr_207", name: "Daan Mulder", email: "daan.mulder@atelierkade.example", jobTitle: "Partner", calendarId: "cal_daan" },
    ];
    const rooms = [
        { id: "room_loft", name: "Loft", floor: 3, capacity: 14, hasScreen: true, calendarId: "cal_room_loft" },
        { id: "room_kade", name: "Kade", floor: 1, capacity: 4, hasScreen: true, calendarId: "cal_room_kade" },
        { id: "room_cabine", name: "Cabine", floor: 1, capacity: 2, hasScreen: false, calendarId: "cal_room_cabine" },
        { id: "room_werf", name: "Werf", floor: 2, capacity: 6, hasScreen: true, calendarId: "cal_room_werf" },
    ];

    const sanne = people[0].email;
    const femke = people[1].email;
    const joris = people[2].email;
    const jorisP = people[3].email;
    const lotte = people[4].email;
    const bram = people[5].email;
    const daan = people[6].email;
    const team = [sanne, femke, joris, lotte];

    // calendar, title, start, end, location, organizer, attendees, recurring, all day, shown as
    const events = [
        ["cal_sanne", "Fee proposal Rijnmond", "2026-04-16T10:00", "2026-04-16T11:00", null, sanne, [], false, false, "busy"],
        ["cal_sanne", "Stand-up", "2026-04-17T09:30", "2026-04-17T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_sanne", "Stand-up", "2026-04-20T09:30", "2026-04-20T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_sanne", "Client call Rijnmond", "2026-04-20T10:30", "2026-04-20T12:00", "Online", sanne, [bram], false, false, "busy"],
        ["cal_sanne", "Catch-up with Lotte", "2026-04-20T14:00", "2026-04-20T14:30", null, lotte, [sanne], true, false, "busy"],
        ["cal_sanne", "Site visit Zaandam", "2026-04-21T09:00", "2026-04-21T12:00", "Zaandam", sanne, [daan], false, false, "busy"],
        ["cal_sanne", "Budget review", "2026-04-21T15:00", "2026-04-21T16:00", "Cabine", bram, [sanne], false, false, "busy"],
        ["cal_sanne", "Stand-up", "2026-04-22T09:30", "2026-04-22T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_sanne", "Interview summer intern", "2026-04-22T13:30", "2026-04-22T14:30", "Cabine", sanne, [], false, false, "busy"],
        ["cal_sanne", "Call with the printer", "2026-04-23T11:00", "2026-04-23T11:30", "Online", sanne, [lotte], false, false, "busy"],
        ["cal_sanne", "Fee check", "2026-04-23T14:00", "2026-04-23T14:30", null, bram, [sanne], false, false, "busy"],
        ["cal_sanne", "Stand-up", "2026-04-24T09:30", "2026-04-24T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_sanne", "Portfolio photos", "2026-04-24T15:00", "2026-04-24T17:00", "Studio", lotte, [sanne], false, false, "busy"],

        ["cal_femke", "Stand-up", "2026-04-17T09:30", "2026-04-17T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_femke", "Day off", "2026-04-20T00:00", "2026-04-21T00:00", null, femke, [], false, true, "busy"],
        ["cal_femke", "Model workshop", "2026-04-21T14:00", "2026-04-21T15:00", "Workshop", jorisP, [femke], false, false, "busy"],
        ["cal_femke", "Stand-up", "2026-04-22T09:30", "2026-04-22T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_femke", "Call with lighting supplier", "2026-04-22T11:30", "2026-04-22T12:00", "Online", femke, [], false, false, "busy"],
        ["cal_femke", "Drawing check", "2026-04-22T16:00", "2026-04-22T16:30", null, femke, [lotte], false, false, "busy"],
        ["cal_femke", "Drawing review", "2026-04-23T09:00", "2026-04-23T10:00", null, daan, [femke], false, false, "busy"],
        ["cal_femke", "Dentist", "2026-04-23T16:30", "2026-04-23T17:30", null, femke, [], false, false, "busy"],
        ["cal_femke", "Stand-up", "2026-04-24T09:30", "2026-04-24T10:00", "Studio", sanne, team, true, false, "busy"],

        ["cal_joris_vd", "Stand-up", "2026-04-17T09:30", "2026-04-17T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_joris_vd", "Stand-up", "2026-04-20T09:30", "2026-04-20T10:00", "Studio", sanne, team, true, false, "busy"],
        ["cal_joris_vd", "Structural engineer", "2026-04-21T10:00", "2026-04-21T11:00", "Online", joris, [], false, false, "busy"],
        ["cal_joris_vd", "Municipality workshop", "2026-04-22T09:00", "2026-04-22T10:30", "Stadsloket", joris, [], false, false, "busy"],
        ["cal_joris_vd", "Permit call", "2026-04-22T13:30", "2026-04-22T14:00", "Online", joris, [], false, false, "busy"],
        ["cal_joris_vd", "1:1 with Daan", "2026-04-23T14:30", "2026-04-23T15:00", null, daan, [joris], true, false, "busy"],
        ["cal_joris_vd", "Reminder: hand in hours", "2026-04-23T15:30", "2026-04-23T15:45", null, joris, [], true, false, "free"],
        ["cal_joris_vd", "Stand-up", "2026-04-24T09:30", "2026-04-24T10:00", "Studio", sanne, team, true, false, "busy"],

        ["cal_joris_p", "Model workshop", "2026-04-21T14:00", "2026-04-21T15:00", "Workshop", jorisP, [femke], false, false, "busy"],
        ["cal_lotte", "Catch-up with Lotte", "2026-04-20T14:00", "2026-04-20T14:30", null, lotte, [sanne], true, false, "busy"],
        ["cal_lotte", "Call with the printer", "2026-04-23T11:00", "2026-04-23T11:30", "Online", sanne, [lotte], false, false, "busy"],
        ["cal_bram", "Budget review", "2026-04-21T15:00", "2026-04-21T16:00", "Cabine", bram, [sanne], false, false, "busy"],
        ["cal_daan", "Drawing review", "2026-04-23T09:00", "2026-04-23T10:00", null, daan, [femke], false, false, "busy"],
        ["cal_daan", "1:1 with Joris", "2026-04-23T14:30", "2026-04-23T15:00", null, daan, [joris], true, false, "busy"],

        ["cal_room_kade", "Tender team", "2026-04-20T13:00", "2026-04-20T15:00", "Kade", daan, [], false, false, "busy"],
        ["cal_room_kade", "Supplier visit", "2026-04-22T14:00", "2026-04-22T15:30", "Kade", lotte, [], false, false, "busy"],
        ["cal_room_kade", "Tender team", "2026-04-23T13:00", "2026-04-23T15:00", "Kade", daan, [], false, false, "busy"],
        ["cal_room_kade", "Insurance call", "2026-04-23T16:00", "2026-04-23T17:00", "Kade", bram, [], false, false, "busy"],
        ["cal_room_werf", "Material samples", "2026-04-21T09:30", "2026-04-21T11:30", "Werf", jorisP, [], false, false, "busy"],
        ["cal_room_werf", "Library project", "2026-04-22T15:00", "2026-04-22T17:00", "Werf", daan, [], false, false, "busy"],
        ["cal_room_werf", "Library project", "2026-04-23T10:00", "2026-04-23T12:00", "Werf", daan, [], false, false, "busy"],
        ["cal_room_loft", "Client presentation Haven", "2026-04-22T09:00", "2026-04-22T17:00", "Loft", daan, [], false, false, "busy"],
        ["cal_room_loft", "Friday lunch talk", "2026-04-24T12:00", "2026-04-24T13:30", "Loft", lotte, [], true, false, "busy"],
        ["cal_room_cabine", "Budget review", "2026-04-21T15:00", "2026-04-21T16:00", "Cabine", bram, [sanne], false, false, "busy"],
        ["cal_room_cabine", "Interview summer intern", "2026-04-22T13:30", "2026-04-22T14:30", "Cabine", sanne, [], false, false, "busy"],
    ].map((e, i) => ({
        id: "evt_" + (7301 + i),
        calendarId: e[0],
        title: e[1],
        start: e[2],
        end: e[3],
        allDay: e[8],
        showAs: e[9],
        location: e[4],
        organizerEmail: e[5],
        attendeeEmails: e[6],
        recurring: e[7],
    }));

    const calendarIds = people.map(p => p.calendarId).concat(rooms.map(r => r.calendarId));
    let nextId = 7401;

    return {
        getMyProfile() {
            return people[0];
        },
        searchPeople({ name }) {
            const wanted = name.toLowerCase();
            return people.filter(p => p.name.toLowerCase().indexOf(wanted) !== -1);
        },
        listRooms() {
            return rooms;
        },
        listEvents({ calendarId, from, to }) {
            if (calendarIds.indexOf(calendarId) === -1) throw new Error("No calendar with id " + calendarId);
            return events
                .filter(e => e.calendarId === calendarId && e.start < to + "T24:00" && e.end > from + "T00:00")
                .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
        },
        createEvent({ title, start, end, attendeeEmails, roomId }) {
            if (start.length !== 16 || end.length !== 16) throw new Error("start and end must be local times like 2026-04-20T09:00");
            if (start >= end) throw new Error("The event must end after it starts");
            let room = null;
            if (roomId) {
                room = rooms.filter(r => r.id === roomId)[0];
                if (!room) throw new Error("No room with id " + roomId);
                const taken = events.filter(e => e.calendarId === room.calendarId && e.showAs === "busy" && e.start < end && e.end > start);
                if (taken.length > 0) throw new Error("Room " + room.name + " is already booked in that time");
            }
            const calendars = [people[0].calendarId];
            people.forEach(p => {
                if (p !== people[0] && attendeeEmails.indexOf(p.email) !== -1) calendars.push(p.calendarId);
            });
            if (room) calendars.push(room.calendarId);
            const created = calendars.map(calendarId => ({
                id: "evt_" + nextId++,
                calendarId: calendarId,
                title: title,
                start: start,
                end: end,
                allDay: false,
                showAs: "busy",
                location: room ? room.name : null,
                organizerEmail: people[0].email,
                attendeeEmails: attendeeEmails,
                recurring: false,
            }));
            created.forEach(e => events.push(e));
            return created[0];
        },
    };
}
