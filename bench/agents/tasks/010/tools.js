(now) => {
    const tours = [
        { id: "tour_ribeira", name: "Ribeira & Old Town Walk", durationMinutes: 150, price: 22, maxGuests: 14, archived: false },
        { id: "tour_petiscos", name: "Petiscos Food Walk", durationMinutes: 210, price: 68, maxGuests: 10, archived: false },
        { id: "tour_azulejo", name: "Azulejo Tile Tour", durationMinutes: 120, price: 25, maxGuests: 12, archived: false },
        { id: "tour_douro", name: "Douro Sunset Walk", durationMinutes: 120, price: 19, maxGuests: 16, archived: false },
        { id: "tour_foz", name: "Foz by Bike", durationMinutes: 180, price: 39, maxGuests: 8, archived: false },
        { id: "tour_lights", name: "Christmas Lights Walk", durationMinutes: 90, price: 18, maxGuests: 14, archived: false },
        { id: "tour_bookshops", name: "Bookshops & Cafés", durationMinutes: 120, price: 20, maxGuests: 10, archived: true },
    ];

    // weekday: 0 is Monday
    const slots = [
        { tour: 0, weekday: 1, time: "10:00", from: "2026-01-01", to: "2026-12-31", low: 5, spread: 9, language: "en" },
        { tour: 0, weekday: 3, time: "10:00", from: "2026-01-01", to: "2026-12-31", low: 4, spread: 8, language: "es" },
        { tour: 0, weekday: 5, time: "10:00", from: "2026-01-01", to: "2026-12-31", low: 7, spread: 8, language: "en" },
        { tour: 1, weekday: 4, time: "17:30", from: "2026-01-01", to: "2026-12-31", low: 5, spread: 6, language: "en" },
        { tour: 1, weekday: 5, time: "17:30", from: "2026-01-01", to: "2026-12-31", low: 6, spread: 5, language: "en" },
        { tour: 2, weekday: 2, time: "10:30", from: "2026-01-01", to: "2026-12-31", low: 2, spread: 7, language: "en" },
        { tour: 2, weekday: 6, time: "10:30", from: "2026-01-01", to: "2026-12-31", low: 2, spread: 9, language: "pt" },
        { tour: 3, weekday: 4, time: "18:00", from: "2026-04-01", to: "2026-10-31", low: 6, spread: 10, language: "en" },
        { tour: 3, weekday: 6, time: "18:00", from: "2026-04-01", to: "2026-10-31", low: 7, spread: 10, language: "en" },
        { tour: 4, weekday: 5, time: "09:30", from: "2026-04-01", to: "2026-11-08", low: 2, spread: 7, language: "en" },
        { tour: 5, weekday: 2, time: "18:30", from: "2026-12-01", to: "2027-01-06", low: 3, spread: 6, language: "en" },
        { tour: 5, weekday: 4, time: "18:30", from: "2026-12-01", to: "2027-01-06", low: 5, spread: 6, language: "en" },
    ];

    const two = n => (n < 10 ? "0" : "") + n;
    const monthLength = { 8: 31, 9: 30, 10: 31, 11: 30, 12: 31 };
    const missing = [0, 1, 0, 0, 2, 0, 1];
    const departures = [];
    let month = 8;
    let day = 24; // a Monday
    for (let d = 0; d < 119; d++) {
        const date = "2026-" + two(month) + "-" + two(day);
        for (let k = 0; k < slots.length; k++) {
            const slot = slots[k];
            if (slot.weekday !== d % 7 || date < slot.from || date > slot.to) continue;
            const tour = tours[slot.tour];
            const n = departures.length;
            const booked = Math.min(tour.maxGuests, slot.low + (n * 7 + k * 5) % slot.spread);
            const rain = d % 19 === 8;
            const future = date >= "2026-12-02";
            const cancelled = !future && (rain || booked < 3);
            const forgotten = n % 17 === 6;
            departures.push({
                id: "dep_" + (4100 + n),
                tourId: tour.id,
                startsAt: date + "T" + slot.time,
                guide: slot.language === "es" ? "Tomás Leite" : "Inês Moutinho",
                language: slot.language,
                maxGuests: tour.maxGuests,
                bookedGuests: booked,
                checkedInGuests: future || cancelled || forgotten ? null : Math.max(1, booked - missing[n % 7]),
                status: future ? "scheduled" : cancelled ? "cancelled" : "completed",
                cancelReason: cancelled ? (rain ? "weather" : "too_few_guests") : null,
            });
        }
        day++;
        if (day > monthLength[month]) {
            day = 1;
            month++;
        }
    }

    return {
        listTours() {
            return { tours };
        },
        listDepartures({ from, to, tourId, page = 1 }) {
            if (!from || !to) throw new Error("from and to are required");
            const found = departures.filter(x => {
                const date = x.startsAt.slice(0, 10);
                return date >= from && date <= to && (!tourId || x.tourId === tourId);
            });
            return {
                departures: found.slice((page - 1) * 40, page * 40),
                total: found.length,
                nextPage: page * 40 < found.length ? page + 1 : null,
            };
        },
    };
}
