(now) => {
    const graz = { code: "GRZ", name: "Graz Airport", city: "Graz", timeZone: "Europe/Vienna" };
    const frankfurt = { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", timeZone: "Europe/Berlin" };
    const singapore = { code: "SIN", name: "Changi Airport", city: "Singapore", timeZone: "Asia/Singapore" };
    const auckland = { code: "AKL", name: "Auckland Airport", city: "Auckland", timeZone: "Pacific/Auckland" };

    const booking = {
        reference: "K7QX2M",
        status: "confirmed",
        bookedOn: "2025-10-02",
        passengers: [
            { title: "Mrs", firstName: "Hildegard", lastName: "Reiter", ticketNumber: "618-2204417093", specialAssistance: null },
        ],
        journeys: [
            {
                direction: "outbound",
                cabin: "premium_economy",
                checkedBags: 2,
                segments: [
                    { flightNumber: "LH1265", operatedBy: "Lufthansa CityLine", aircraft: "CRJ900", from: graz, to: frankfurt, departsAt: "2026-02-10T09:50", arrivesAt: "2026-02-10T11:20", departureTerminal: null, arrivalTerminal: "1", seat: "7C" },
                    { flightNumber: "SQ325", operatedBy: "Singapore Airlines", aircraft: "A350-900", from: frankfurt, to: singapore, departsAt: "2026-02-10T12:25", arrivesAt: "2026-02-11T07:35", departureTerminal: "1", arrivalTerminal: "3", seat: "33H" },
                    { flightNumber: "SQ281", operatedBy: "Singapore Airlines", aircraft: "B777-300ER", from: singapore, to: auckland, departsAt: "2026-02-11T09:20", arrivesAt: "2026-02-12T00:05", departureTerminal: "3", arrivalTerminal: "I", seat: "32D" },
                ],
            },
            {
                direction: "return",
                cabin: "premium_economy",
                checkedBags: 2,
                segments: [
                    { flightNumber: "SQ282", operatedBy: "Singapore Airlines", aircraft: "B777-300ER", from: auckland, to: singapore, departsAt: "2026-04-09T14:10", arrivesAt: "2026-04-09T20:50", departureTerminal: "I", arrivalTerminal: "3", seat: "32D" },
                    { flightNumber: "SQ326", operatedBy: "Singapore Airlines", aircraft: "A350-900", from: singapore, to: frankfurt, departsAt: "2026-04-09T22:10", arrivesAt: "2026-04-10T05:05", departureTerminal: "3", arrivalTerminal: "1", seat: "33H" },
                    { flightNumber: "LH1262", operatedBy: "Lufthansa CityLine", aircraft: "CRJ900", from: frankfurt, to: graz, departsAt: "2026-04-10T08:05", arrivesAt: "2026-04-10T09:25", departureTerminal: "1", arrivalTerminal: null, seat: null },
                ],
            },
        ],
        totalPaid: { amount: 2486.4, currency: "EUR" },
    };

    return {
        getFlightBooking({ reference, lastName }) {
            const matches = reference.trim().toUpperCase() === booking.reference && lastName.trim().toLowerCase() === "reiter";
            if (!matches) throw new Error("No booking found for this reference and name");
            return booking;
        },
    };
}
