(now) => {
    const calendars = [
        { id: "cal_jakob", name: "Jakob", primary: true, timeZone: "Europe/Vienna", color: "blue" },
        { id: "cal_lena", name: "Lena", primary: false, timeZone: "Europe/Vienna", color: "green" },
        { id: "cal_kids", name: "Kids", primary: false, timeZone: "Europe/Vienna", color: "orange" },
        { id: "cal_bins", name: "Bin collection", primary: false, timeZone: "Europe/Vienna", color: "grey" }
    ];

    let count = 0;
    const timed = (date, from, to, title, location = null, status = "confirmed", showAs = "busy") => ({
        id: "ev_" + (9100 + ++count), title, allDay: false,
        start: date + "T" + from + ":00+01:00", end: date + "T" + to + ":00+01:00", location, status, showAs
    });
    const allDay = (start, end, title, showAs) => ({
        id: "ev_" + (9100 + ++count), title, allDay: true, start, end, location: null, status: "confirmed", showAs
    });

    const events = {
        cal_jakob: [
            timed("2026-03-02", "09:00", "10:00", "Weekly planning"),
            timed("2026-03-03", "14:00", "15:30", "Site visit Floridsdorf", "Floridsdorf"),
            timed("2026-03-04", "19:30", "21:00", "Volleyball", "Sporthalle Brigittenau"),
            timed("2026-03-05", "18:30", "21:30", "Team dinner", "Gasthaus Wolf"),
            timed("2026-03-06", "08:15", "09:00", "Car to the garage"),
            timed("2026-03-07", "09:30", "11:30", "Hardware store and dump"),
            timed("2026-03-09", "09:00", "10:00", "Weekly planning"),
            timed("2026-03-10", "13:00", "14:00", "Lunch with Miriam"),
            timed("2026-03-11", "19:30", "21:00", "Volleyball", "Sporthalle Brigittenau"),
            timed("2026-03-12", "16:00", "17:00", "Dentist", "Dr. Pichler"),
            allDay("2026-03-13", "2026-03-14", "Thomas's birthday", "free"),
            timed("2026-03-14", "20:00", "22:30", "Football at Georg's"),
            timed("2026-03-16", "09:00", "10:00", "Weekly planning"),
            timed("2026-03-18", "19:30", "21:00", "Volleyball", "Sporthalle Brigittenau")
        ],
        cal_lena: [
            timed("2026-03-03", "18:30", "19:45", "Pilates"),
            timed("2026-03-04", "10:00", "11:00", "Tax adviser"),
            timed("2026-03-05", "12:30", "13:30", "Lunch with Ines", "Café Korb"),
            timed("2026-03-07", "10:00", "12:00", "Brunch with Sara"),
            allDay("2026-03-09", "2026-03-12", "Conference Graz", "busy"),
            timed("2026-03-12", "19:30", "20:30", "Call with Oma", null, "cancelled"),
            timed("2026-03-13", "16:30", "18:30", "Budget meeting", "Office, room 4.12"),
            allDay("2026-03-14", "2026-03-15", "Pay the cleaning lady", "free"),
            timed("2026-03-15", "15:00", "17:00", "Coffee at Mama's"),
            timed("2026-03-17", "19:00", "20:30", "Parents' evening", "Volksschule Novaragasse"),
            timed("2026-03-19", "18:30", "19:45", "Pilates")
        ],
        cal_kids: [
            timed("2026-03-04", "15:00", "16:00", "Emil swimming", "Stadthallenbad"),
            timed("2026-03-06", "15:30", "17:30", "Clara at Hannah's"),
            timed("2026-03-07", "14:00", "16:00", "Emil: Paul's birthday party"),
            timed("2026-03-11", "15:00", "16:00", "Emil swimming", "Stadthallenbad"),
            timed("2026-03-12", "14:30", "15:15", "Clara flute lesson"),
            allDay("2026-03-13", "2026-03-14", "School closed (teacher training)", "free"),
            timed("2026-03-18", "15:00", "16:00", "Emil swimming", "Stadthallenbad")
        ],
        cal_bins: [
            allDay("2026-03-05", "2026-03-06", "Paper", "free"),
            allDay("2026-03-10", "2026-03-11", "General waste", "free"),
            allDay("2026-03-19", "2026-03-20", "Paper", "free")
        ]
    };

    const sitters = [
        { id: "sit_41", name: "Mila Horvat", hourlyRate: 14, rating: 4.9, pastBookings: 11 },
        { id: "sit_57", name: "Jonas Eder", hourlyRate: 12.5, rating: 4.6, pastBookings: 2 },
        { id: "sit_63", name: "Frau Steiner", hourlyRate: 16, rating: null, pastBookings: 0 }
    ];
    const slot = (date, from, to) => ({ date, from, to });
    const slots = {
        sit_41: [
            slot("2026-03-04", "17:00", "23:30"),
            slot("2026-03-05", "17:00", "23:30"),
            slot("2026-03-06", "18:00", "22:00"),
            slot("2026-03-07", "17:00", "23:30"),
            slot("2026-03-08", "16:00", "23:00"),
            slot("2026-03-10", "17:00", "23:30"),
            slot("2026-03-12", "18:00", "23:30"),
            slot("2026-03-13", "18:30", "23:00"),
            slot("2026-03-14", "15:00", "23:30"),
            slot("2026-03-15", "16:00", "23:00"),
            slot("2026-03-17", "17:00", "23:30"),
            slot("2026-03-19", "17:00", "23:30")
        ],
        sit_57: [
            slot("2026-03-06", "18:00", "23:30"),
            slot("2026-03-09", "18:00", "23:00"),
            slot("2026-03-16", "18:00", "23:30")
        ],
        sit_63: [
            slot("2026-03-10", "08:00", "13:00"),
            slot("2026-03-17", "08:00", "13:00")
        ]
    };

    return {
        listCalendars() {
            return { calendars: calendars };
        },
        listEvents({ calendarId, from, to }) {
            if (!events[calendarId]) throw new Error("Calendar not found: " + calendarId);
            return {
                events: events[calendarId].filter(e =>
                    e.start.slice(0, 10) <= to && (e.allDay ? e.end > from : e.end.slice(0, 10) >= from))
            };
        },
        listSitters() {
            return { sitters: sitters };
        },
        getSitterAvailability({ sitterId, from, to }) {
            if (!slots[sitterId]) throw new Error("Sitter not found: " + sitterId);
            return { slots: slots[sitterId].filter(s => s.date >= from && s.date <= to) };
        }
    };
}
