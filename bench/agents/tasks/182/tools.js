(now) => {
    // id, business, contact, email, country, since, plan, interval, price, status, discount, cancelled, credit balance
    const customers = [
        ["C-1008", "Salon Moreau", "Claire Moreau", "claire@salonmoreau.example", "BE", "2023-02-06", "Solo", "month", 2900, "active", null, null, 669],
        ["C-1012", "Coiffure Lambert", "Didier Lambert", "info@coiffurelambert.example", "BE", "2023-03-21", "Solo", "month", 2900, "active", null, null, 0],
        ["C-1019", "Barbier Saint-Jean", "Mehdi Amrani", "mehdi@barbiersaintjean.example", "FR", "2023-06-02", "Solo", "year", 29000, "active", null, null, 0],
        ["C-1023", "Studio Nadia", "Nadia Kaminski", "nadia@studionadia.example", "BE", "2023-09-14", "Team", "month", 4900, "active", null, null, 0],
        ["C-1027", "Haarwerk Aachen", "Silke Thelen", "silke@haarwerk-aachen.example", "DE", "2023-10-30", "Team", "year", 49000, "active", null, null, 0],
        ["C-1031", "Kapsalon De Krul", "Greet Willems", "greet@dekrul.example", "BE", "2024-01-11", "Solo", "month", 1900, "active", null, null, 0],
        ["C-1037", "Atelier Roche", "Bastien Roche", "contact@atelierroche.example", "FR", "2024-02-27", "Team", "year", 49000, "active", null, null, 1500],
        ["C-1042", "Hair by Femi", "Femi Adeyemi", "femi@hairbyfemi.example", "NL", "2026-11-05", "Solo", "month", 2900, "trial", null, null, 0],
        ["C-1046", "Ongles & Co", "Laurence Petit", "laurence@onglesco.example", "BE", "2024-05-08", "Solo", "month", 1900, "past_due", null, null, 0],
        ["C-1050", "La Petite Coupe", "Solange Girard", "solange@lapetitecoupe.example", "FR", "2024-06-19", "Team", "month", 4900, "cancelled", null, "2026-11-15T18:03:00Z", 0],
        ["C-1055", "Barbershop Vieux-Port", "Karim Benali", "karim@vieuxport.example", "FR", "2024-09-03", "Team", "month", 3900, "active", null, null, 0],
        ["C-1061", "Salon Iris", "Iris Vandamme", "iris@saloniris.example", "BE", "2024-11-25", "Solo", "year", 19000, "active", null, null, 0],
        ["C-1066", "Nagelstudio Mila", "Mila Jovanovic", "mila@nagelstudiomila.example", "NL", "2025-03-13", "Solo", "month", 1520, "active", 20, null, 0],
        ["C-1070", "Institut Clavel", "Odile Clavel", "odile@institutclavel.example", "FR", "2025-07-01", "Team", "month", 4410, "active", 10, null, 250],
        ["C-1074", "Tête à Tête", "Jonas Lemmens", "jonas@teteatete.example", "BE", "2025-10-16", "Solo", "month", 2900, "active", null, null, 0],
        ["C-1079", "Knip & Zo", "Marloes Dekker", "marloes@knipenzo.example", "NL", "2026-04-09", "Studio", "month", 7900, "active", null, null, 0],
    ].map(([id, businessName, contactName, email, country, since, plan, interval, priceCents, status, discountPercent, cancelledAt, creditBalanceCents]) => ({
        id, businessName, contactName, email, country, customerSince: since + "T10:00:00Z",
        subscription: { plan, interval, priceCents, status, discountPercent, cancelledAt }, creditBalanceCents,
    }));

    // id, subject, name, email, customer, status, tags, created
    const tickets = [
        [6421, "Will this happen again?", "Bastien Roche", "contact@atelierroche.example", "C-1037", "open", ["outage"], "2026-11-16T08:41:00Z"],
        [6420, "Second calendar for my assistant", "Marloes Dekker", "marloes@knipenzo.example", "C-1079", "open", ["calendar"], "2026-11-16T08:05:00Z"],
        [6419, "Lost bookings on Saturday", "Jonas Lemmens", "jonas@teteatete.example", "C-1074", "open", ["outage"], "2026-11-16T07:30:00Z"],
        [6418, "Cancelling my account", "Solange Girard", "solange@lapetitecoupe.example", "C-1050", "solved", ["outage", "cancellation"], "2026-11-15T17:52:00Z"],
        [6417, "Clients could not book", "Mila Jovanovic", "mila@nagelstudiomila.example", "C-1066", "open", ["outage"], "2026-11-15T14:19:00Z"],
        [6416, "Compensation?", "Didier Lambert", "info@coiffurelambert.example", "C-1012", "open", ["outage", "billing"], "2026-11-15T11:07:00Z"],
        [6415, "Invoice for October", "Silke Thelen", "silke@haarwerk-aachen.example", "C-1027", "solved", ["billing"], "2026-11-15T09:36:00Z"],
        [6414, "Page is back, thanks", "Laurence Petit", "laurence@onglesco.example", "C-1046", "solved", ["outage"], "2026-11-14T19:58:00Z"],
        [6413, "Still down??", "Yanis Benali", "yanis@vieuxport.example", "C-1055", "solved", ["outage"], "2026-11-14T16:44:00Z"],
        [6412, "I wanted to book a haircut", "Emma Leclercq", "emma.leclercq@gmail.example", null, "solved", ["outage"], "2026-11-14T15:21:00Z"],
        [6411, "Error 503 on my booking page", "Odile Clavel", "odile@institutclavel.example", "C-1070", "solved", ["outage"], "2026-11-14T14:50:00Z"],
        [6410, "Site down", "Femi Adeyemi", "femi@hairbyfemi.example", "C-1042", "solved", ["outage"], "2026-11-14T13:32:00Z"],
        [6409, "Nobody can book with us", "Iris Vandamme", "iris@saloniris.example", "C-1061", "solved", ["outage"], "2026-11-14T12:47:00Z"],
        [6408, "Booking link shows an error", "Claire Moreau", "claire@salonmoreau.example", "C-1008", "solved", ["outage"], "2026-11-14T11:59:00Z"],
        [6407, "Pagina werkt niet", "Greet Willems", "greet@dekrul.example", "C-1031", "solved", ["outage"], "2026-11-14T11:15:00Z"],
        [6406, "Booking page not loading", "Karim Benali", "karim@vieuxport.example", "C-1055", "solved", ["outage"], "2026-11-14T10:38:00Z"],
        [6405, "Is something wrong?", "Didier Lambert", "info@coiffurelambert.example", "C-1012", "solved", ["outage"], "2026-11-14T10:02:00Z"],
        [6404, "Error when I open my page", "Nadia Kaminski", "nadia@studionadia.example", "C-1023", "solved", ["outage"], "2026-11-14T09:27:00Z"],
        [6403, "Your page for Barbier Saint-Jean is broken", "Louis Fabre", "louis.fabre@orange.example", null, "solved", ["outage"], "2026-11-14T09:11:00Z"],
        [6402, "Booking down since 9", "Mehdi Amrani", "mehdi@barbiersaintjean.example", "C-1019", "solved", ["outage"], "2026-11-14T09:06:00Z"],
        [6401, "How do I add a day off?", "Femi Adeyemi", "femi@hairbyfemi.example", "C-1042", "solved", ["calendar"], "2026-11-13T15:40:00Z"],
        [6400, "Text message reminders", "Silke Thelen", "silke@haarwerk-aachen.example", "C-1027", "solved", ["reminders"], "2026-11-13T10:12:00Z"],
        [6399, "New card number", "Laurence Petit", "laurence@onglesco.example", "C-1046", "open", ["billing"], "2026-11-12T16:25:00Z"],
        [6398, "Logo looks blurred", "Iris Vandamme", "iris@saloniris.example", "C-1061", "solved", ["design"], "2026-11-12T09:49:00Z"],
    ].map(([number, subject, name, email, customerId, status, tags, createdAt]) => ({ id: "T-" + number, subject, from: { name, email }, customerId, status, tags, createdAt }));

    const findCustomer = customerId => {
        const customer = customers.find(c => c.id === customerId);
        if (!customer) throw new Error("No such customer: " + customerId);
        return customer;
    };
    let nextCredit = 588;

    return {
        searchTickets({ tag, status, page = 1 }) {
            const found = tickets.filter(t => (!tag || t.tags.indexOf(tag) >= 0) && (!status || t.status === status));
            return { tickets: found.slice((page - 1) * 10, page * 10), totalCount: found.length, nextPage: page * 10 < found.length ? page + 1 : null };
        },
        getCustomer({ customerId }) {
            const customer = findCustomer(customerId);
            return { ...customer, subscription: { ...customer.subscription } };
        },
        createCredit({ customerId, amountCents, note }) {
            const customer = findCustomer(customerId);
            if (typeof amountCents !== "number" || amountCents % 1 !== 0 || amountCents <= 0) throw new Error("amountCents must be a whole number above 0");
            customer.creditBalanceCents += amountCents;
            const id = "CR-" + nextCredit;
            nextCredit += 1;
            return { id, customerId, amountCents, note, newBalanceCents: customer.creditBalanceCents };
        },
    };
}
