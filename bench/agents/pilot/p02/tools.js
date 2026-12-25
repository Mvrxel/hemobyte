(now) => {
    const agents = {
        monica: { id: "ag_11", name: "Monica Reyes" },
        derek: { id: "ag_14", name: "Derek Olsen" },
        fatima: { id: "ag_17", name: "Fatima Siddiqui" },
        kyle: { id: "ag_19", name: "Kyle Brennan" }
    };

    // id, createdAt, firstReplyAt, agent, status, priority, channel, requester, company, subject
    const tickets = [
        [30405, "2026-02-06T16:30:00Z", "2026-02-06T22:45:00Z", "derek", "solved", "normal", "email", "Paula Jennings", "Lakeview Dental", "January payslips are missing the overtime line"],
        [30408, "2026-02-06T21:12:00Z", "2026-02-09T15:55:00Z", "monica", "solved", "low", "web", "Greg Sandoval", "Sandoval Roofing", "How do I change our company logo?"],
        [30410, "2026-02-08T22:20:00Z", "2026-02-09T16:08:00Z", "kyle", "solved", "normal", "email", "Tina Marsh", "Marsh & Doyle Bakery", "New employee can't log in"],
        [30412, "2026-02-09T13:42:00Z", "2026-02-09T15:25:00Z", "fatima", "solved", "high", "email", "Robert Kim", "Kim Auto Parts", "Payroll run stuck at 80%"],
        [30413, "2026-02-09T15:18:00Z", "2026-02-09T16:02:00Z", "kyle", "solved", "normal", "phone", "Denise Carter", "Oak Park Montessori", "Wrong tax form for a part-time teacher"],
        [30415, "2026-02-09T16:51:00Z", "2026-02-09T21:36:00Z", "monica", "solved", "normal", "web", "Hal Whitaker", "Whitaker Landscaping", "Import of hours from a spreadsheet fails"],
        [30416, "2026-02-09T19:05:00Z", "2026-02-09T20:20:00Z", "derek", "solved", "low", "email", "Paula Jennings", "Lakeview Dental", "Copy of last month's invoice"],
        [30419, "2026-02-09T21:47:00Z", "2026-02-10T15:31:00Z", "fatima", "solved", "normal", "email", "Luis Medrano", "Medrano Plumbing", "Bank account change for two employees"],
        [30421, "2026-02-10T00:33:00Z", "2026-02-10T17:10:00Z", "kyle", "pending", "normal", "web", "Amy Schultz", "Prairie Yoga Studio", "Vacation balance looks wrong"],
        [30422, "2026-02-10T14:55:00Z", "2026-02-10T18:48:00Z", "derek", "solved", "normal", "email", "Victor Hsu", "Hsu Family Pharmacy", "Add a second approver"],
        [30424, "2026-02-10T16:20:00Z", "2026-02-10T16:41:00Z", "monica", "solved", "high", "phone", "Robert Kim", "Kim Auto Parts", "Direct deposit rejected by the bank"],
        [30427, "2026-02-10T20:12:00Z", "2026-02-11T17:27:00Z", "kyle", "open", "normal", "email", "Nadine Foster", "Foster Event Rentals", "Seasonal workers show up twice"],
        [30428, "2026-02-10T22:39:00Z", "2026-02-10T22:58:00Z", "fatima", "solved", "low", "web", "Denise Carter", "Oak Park Montessori", "Where can I download the yearly summary?"],
        [30430, "2026-02-11T03:16:00Z", "2026-02-11T16:05:00Z", "derek", "solved", "normal", "email", "Carl Lindgren", "Lindgren Hardware", "Password reset mail never arrives"],
        [30431, "2026-02-11T15:40:00Z", "2026-02-11T19:22:00Z", "monica", "pending", "normal", "email", "Hal Whitaker", "Whitaker Landscaping", "Overtime rule for Saturdays"],
        [30434, "2026-02-11T17:03:00Z", "2026-02-12T15:48:00Z", "derek", "solved", "high", "email", "Joyce Abrams", "Abrams Accounting", "Quarterly tax report doesn't add up"],
        [30435, "2026-02-11T19:30:00Z", "2026-02-11T20:11:00Z", "fatima", "solved", "low", "web", "Tina Marsh", "Marsh & Doyle Bakery", "Change the language of payslips to Spanish"],
        [30437, "2026-02-11T22:15:00Z", "2026-02-12T16:52:00Z", "kyle", "solved", "normal", "web", "Greg Sandoval", "Sandoval Roofing", "Employee moved to Indiana"],
        [30440, "2026-02-12T14:21:00Z", "2026-02-12T15:14:00Z", "monica", "solved", "normal", "phone", "Luis Medrano", "Medrano Plumbing", "Correct a bonus paid twice"],
        [30441, "2026-02-12T16:09:00Z", "2026-02-12T17:55:00Z", "fatima", "solved", "normal", "email", "Victor Hsu", "Hsu Family Pharmacy", "Export for our accountant"],
        [30443, "2026-02-12T18:34:00Z", null, null, "new", "normal", "web", "Bernadette Cole", "Cole Street Books", "Sick days not showing in the calendar"],
        [30444, "2026-02-12T21:58:00Z", "2026-02-13T15:20:00Z", "derek", "solved", "low", "email", "Amy Schultz", "Prairie Yoga Studio", "Cancel the time clock add-on"],
        [30447, "2026-02-13T15:02:00Z", "2026-02-13T15:37:00Z", "monica", "solved", "high", "phone", "Joyce Abrams", "Abrams Accounting", "Payroll must go out today, approval button is grey"],
        [30448, "2026-02-13T17:26:00Z", "2026-02-13T22:08:00Z", "kyle", "pending", "normal", "email", "Carl Lindgren", "Lindgren Hardware", "Holiday pay for hourly staff"],
        [30450, "2026-02-13T20:44:00Z", "2026-02-17T16:19:00Z", "fatima", "solved", "normal", "email", "Nadine Foster", "Foster Event Rentals", "Change of pay date in March"],
        [30452, "2026-02-14T01:05:00Z", "2026-02-17T15:44:00Z", "derek", "solved", "low", "web", "Robert Kim", "Kim Auto Parts", "Add a cost center"],
        [30453, "2026-02-14T17:17:00Z", "2026-02-17T19:41:00Z", "fatima", "open", "normal", "web", "Tina Marsh", "Marsh & Doyle Bakery", "Hours from the time clock are missing since Thursday"],
        [30455, "2026-02-15T20:08:00Z", "2026-02-17T17:33:00Z", "monica", "solved", "normal", "email", "Paula Jennings", "Lakeview Dental", "Two employees with the same name"],
        [30456, "2026-02-16T03:10:00Z", "2026-02-17T15:50:00Z", "kyle", "solved", "high", "email", "Hal Whitaker", "Whitaker Landscaping", "Can't approve the February run"],
        [30458, "2026-02-16T16:12:00Z", "2026-02-17T20:06:00Z", "derek", "solved", "normal", "web", "Denise Carter", "Oak Park Montessori", "Question about the snow day policy"],
        [30461, "2026-02-17T15:27:00Z", "2026-02-17T16:15:00Z", "monica", "solved", "normal", "phone", "Bernadette Cole", "Cole Street Books", "Update our mailing address"],
        [30463, "2026-02-17T22:02:00Z", null, "fatima", "new", "normal", "email", "Victor Hsu", "Hsu Family Pharmacy", "Reimburse mileage with the paycheck"],
        [30464, "2026-02-18T13:55:00Z", null, null, "new", "normal", "email", "Greg Sandoval", "Sandoval Roofing", "Need a letter confirming employment"]
    ].map(([id, createdAt, firstReplyAt, agent, status, priority, channel, name, company, subject]) => ({
        id, subject, channel, status, priority,
        requester: { name: name, company: company },
        assignee: agent ? agents[agent] : null,
        createdAt, firstReplyAt
    }));

    const checkTime = (name, value) => {
        if (value && !/^\d{4}-\d{2}-\d{2}T.*Z$/.test(value)) {
            throw new Error(name + " must be a UTC timestamp that ends in Z");
        }
    };

    return {
        listTickets({ createdFrom, createdTo, status, page = 1 }) {
            checkTime("createdFrom", createdFrom);
            checkTime("createdTo", createdTo);
            const found = tickets.filter(t =>
                (!createdFrom || t.createdAt >= createdFrom) &&
                (!createdTo || t.createdAt < createdTo) &&
                (!status || t.status === status));
            return {
                tickets: found.slice((page - 1) * 20, page * 20),
                total: found.length,
                nextPage: page * 20 < found.length ? page + 1 : null
            };
        },
        getBusinessHours() {
            return {
                timeZone: "America/Chicago",
                week: [
                    { day: "monday", open: "09:00", close: "17:00" },
                    { day: "tuesday", open: "09:00", close: "17:00" },
                    { day: "wednesday", open: "09:00", close: "17:00" },
                    { day: "thursday", open: "09:00", close: "17:00" },
                    { day: "friday", open: "09:00", close: "17:00" }
                ],
                holidays: [
                    { date: "2026-01-01", name: "New Year's Day" },
                    { date: "2026-01-19", name: "Martin Luther King Jr. Day" },
                    { date: "2026-02-16", name: "Presidents' Day" },
                    { date: "2026-05-25", name: "Memorial Day" },
                    { date: "2026-07-03", name: "Independence Day (observed)" },
                    { date: "2026-09-07", name: "Labor Day" },
                    { date: "2026-11-26", name: "Thanksgiving" },
                    { date: "2026-11-27", name: "Day after Thanksgiving" },
                    { date: "2026-12-25", name: "Christmas Day" }
                ]
            };
        }
    };
}
