(now) => {
    const line = (description, group, quantity, unitPrice, vatRate) => ({ description, group, quantity, unitPrice, vatRate });
    const paid = (id, receivedOn, amount, method, note = null) => ({ id, receivedOn, amount, method, note });

    const bookings = [
        {
            id: "bkg_0612", customerName: "Niamh Brennan", occasion: "Menu tasting", eventDate: "2026-06-12", venue: "Our kitchen, Oranmore", guests: 4, status: "done",
            customerEmail: "niamh.brennan@example.org", customerPhone: "+353 85 555 0142",
            lines: [line("Tasting menu", "food", 4, 25, 9)],
            payments: [paid("pay_881", "2026-06-12", 109, "card")],
            invoiceNumber: "2026-058", notes: null,
        },
        {
            id: "bkg_0641", customerName: "Declan Foley", occasion: "60th birthday", eventDate: "2026-08-22", venue: "Clarinbridge GAA clubhouse", guests: 65, status: "done",
            customerEmail: null, customerPhone: "+353 87 555 0199",
            lines: [line("Hot buffet", "food", 65, 24, 9), line("Birthday cake", "food", 1, 120, 9), line("Waiting staff, 5 hours", "staff", 2, 125, 23)],
            payments: [paid("pay_902", "2026-07-30", 500, "bank_transfer", "Deposit"), paid("pay_917", "2026-08-25", 1638.7, "bank_transfer")],
            invoiceNumber: "2026-071", notes: null,
        },
        {
            id: "bkg_0655", customerName: "Kilcolgan National School", occasion: "Staff lunch", eventDate: "2026-08-28", venue: "School hall", guests: 18, status: "done",
            customerEmail: "office@kilcolganns.example", customerPhone: null,
            lines: [line("Sandwich lunch", "food", 18, 11.5, 9)],
            payments: [],
            invoiceNumber: "2026-073", notes: "Pays within 30 days",
        },
        {
            id: "bkg_0660", customerName: "Aoife Brennan", occasion: "Christening", eventDate: "2026-09-06", venue: "Family home, Kinvara", guests: 30, status: "done",
            customerEmail: "aoifeb@example.org", customerPhone: "+353 86 555 0117",
            lines: [line("Cold buffet", "food", 30, 19, 9), line("Glass hire", "equipment", 40, 0.85, 23)],
            payments: [paid("pay_925", "2026-09-07", 663.12, "card")],
            invoiceNumber: "2026-076", notes: null,
        },
        {
            id: "bkg_0618", customerName: "Niamh Brennan", occasion: "Wedding", eventDate: "2026-09-19", venue: "Ballinderry Barn", guests: 120, status: "done",
            customerEmail: "niamh.brennan@example.org", customerPhone: "+353 85 555 0142",
            lines: [
                line("Three-course dinner", "food", 110, 42, 9),
                line("Children's dinner", "food", 10, 16, 9),
                line("Canapés at the reception", "food", 110, 6, 9),
                line("Evening food", "food", 80, 7.5, 9),
                line("Prosecco reception, per glass", "drink", 110, 5.5, 23),
                line("House wine, bottles", "drink", 36, 24, 23),
                line("Waiting staff, 8 hours", "staff", 5, 160, 23),
                line("Glass and china hire, per guest", "equipment", 120, 0.85, 23),
            ],
            payments: [paid("pay_874", "2026-06-15", 2000, "bank_transfer", "Deposit")],
            invoiceNumber: null, notes: "Two coeliacs, one nut allergy. Invoice after the weekend.",
        },
        {
            id: "bkg_0667", customerName: "Atlantic Surveyors", occasion: "Office opening", eventDate: "2026-09-25", venue: "Eyre Square, Galway", guests: 40, status: "confirmed",
            customerEmail: "events@atlanticsurveyors.example", customerPhone: null,
            lines: [line("Canapés", "food", 200, 2.4, 9), line("Prosecco, per glass", "drink", 60, 5.5, 23)],
            payments: [paid("pay_931", "2026-09-14", 300, "bank_transfer", "Deposit")],
            invoiceNumber: null, notes: null,
        },
        {
            id: "bkg_0670", customerName: "Sinéad Walsh", occasion: "Communion lunch", eventDate: "2026-05-16", venue: "Family home, Athenry", guests: 25, status: "cancelled",
            customerEmail: "sineadw@example.org", customerPhone: null,
            lines: [line("Cold buffet", "food", 25, 19, 9)],
            payments: [],
            invoiceNumber: null, notes: "Cancelled 2 May",
        },
        {
            id: "bkg_0672", customerName: "Conor and Ruth Daly", occasion: "Wedding", eventDate: "2026-10-10", venue: "Ballinderry Barn", guests: 90, status: "confirmed",
            customerEmail: "ruth.daly@example.org", customerPhone: "+353 83 555 0160",
            lines: [line("Three-course dinner", "food", 90, 42, 9), line("House wine, bottles", "drink", 30, 24, 23), line("Waiting staff, 8 hours", "staff", 4, 160, 23)],
            payments: [paid("pay_919", "2026-08-27", 1500, "bank_transfer", "Deposit")],
            invoiceNumber: null, notes: null,
        },
    ].sort((a, b) => (a.eventDate < b.eventDate ? -1 : 1));

    return {
        findBookings({ customer, from, to, status }) {
            const found = bookings.filter(b =>
                (!customer || b.customerName.toLowerCase().indexOf(customer.toLowerCase()) >= 0) &&
                (!from || b.eventDate >= from) &&
                (!to || b.eventDate <= to) &&
                (!status || b.status === status));
            return {
                bookings: found.map(({ id, customerName, occasion, eventDate, venue, guests, status }) => ({ id, customerName, occasion, eventDate, venue, guests, status })),
            };
        },
        getBooking({ bookingId }) {
            const booking = bookings.find(b => b.id === bookingId);
            if (!booking) throw new Error("Booking not found: " + bookingId);
            return { ...booking };
        },
    };
}
