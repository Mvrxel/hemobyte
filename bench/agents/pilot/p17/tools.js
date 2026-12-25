(now) => {
    const tickets = [
        [48261, "Coffee machine shows error E4", "Hannah Lindqvist", "hannah.lindqvist@mail.example", "chat", "normal", "open", null, "2026-09-01T06:31:00Z", null],
        [48259, "Where is my parcel?", "Tom Becker", "tom.becker@mail.example", "email", "normal", "open", null, "2026-09-01T05:58:00Z", null],
        [48258, "Invoice with VAT number", "Giulia Ferrante", "g.ferrante@studioferrante.example", "web_form", "low", "open", null, "2026-08-31T19:42:00Z", null],
        [48255, "Wrong lid in the box", "Marek Novák", "marek.novak@mail.example", "email", "normal", "open", "Dana", "2026-08-31T16:20:00Z", "2026-08-31T16:55:00Z"],
        [48252, "Return label doesn't print", "Aisha Rahman", "aisha.r@mail.example", "email", "normal", "open", null, "2026-08-31T14:03:00Z", null],
        [48250, "Discount code not accepted", "Pieter de Wit", "pieter@dewit.example", "chat", "normal", "solved", "Luis", "2026-08-31T13:37:00Z", "2026-08-31T13:39:00Z"],
        [48247, "Mixer smells burnt", "Sofia Almeida", "sofia.almeida@mail.example", "web_form", "urgent", "open", "Dana", "2026-08-31T11:15:00Z", null],
        [48246, "Change delivery address", "Jonas Weber", "jonas.weber@mail.example", "email", "high", "solved", null, "2026-08-31T10:48:00Z", null],
        [48243, "Spare seal for K300 kettle", "Claire Dubois", "claire.dubois@mail.example", "email", "low", "pending", "Luis", "2026-08-31T09:12:00Z", "2026-08-31T09:40:00Z"],
        [48240, "Order 90311 arrived twice", "Luca Moretti", "luca.moretti@mail.example", "web_form", "normal", "open", "Luis", "2026-08-31T07:55:00Z", null],
        [48238, "Refund not received", "Emily Carter", "emily.carter@mail.example", "email", "high", "open", "Dana", "2026-08-30T20:26:00Z", "2026-08-31T08:05:00Z"],
        [48236, "Toaster only heats on one side", "Nils Andersson", "nils.andersson@mail.example", "email", "normal", "open", null, "2026-08-30T17:44:00Z", null],
        [48233, "Can I still cancel?", "Katarzyna Zielińska", "k.zielinska@mail.example", "email", "high", "open", "Dana", "2026-08-30T12:09:00Z", null],
        [48231, "Manual in Spanish", "Javier Ortega", "javier.ortega@mail.example", "web_form", "low", "solved", null, "2026-08-30T10:31:00Z", null],
        [48228, "Warranty for a gift", "Miriam Vogel", "miriam.vogel@mail.example", "email", "normal", "open", "Luis", "2026-08-29T18:50:00Z", null],
        [48226, "Fridge door scratched", "David O'Connor", "david.oconnor@mail.example", "web_form", "normal", "open", "Priya", "2026-08-29T15:22:00Z", "2026-08-30T07:30:00Z"],
        [48224, "Login link expired", "Elif Demir", "elif.demir@mail.example", "chat", "normal", "pending", "Priya", "2026-08-29T13:05:00Z", "2026-08-29T13:08:00Z"],
        [48221, "Blender jar cracked after two weeks", "Anna Kowalczyk", "anna.kowalczyk@mail.example", "email", "normal", "open", null, "2026-08-29T09:47:00Z", null],
        [48219, "Delivery to Northern Ireland?", "Sean Gallagher", "sean.gallagher@mail.example", "web_form", "low", "open", null, "2026-08-28T16:33:00Z", null],
        [48216, "Missing screws for wall mount", "Ingrid Haugen", "ingrid.haugen@mail.example", "email", "normal", "open", "Dana", "2026-08-28T14:18:00Z", "2026-08-28T15:41:00Z"],
        [48214, "Price dropped a day after I ordered", "Paul Lefèvre", "paul.lefevre@mail.example", "email", "low", "solved", null, "2026-08-28T11:02:00Z", null],
        [48211, "Dishwasher leaves water on the floor", "Rosa Jiménez", "rosa.jimenez@mail.example", "web_form", "high", "open", "Priya", "2026-08-28T08:39:00Z", null],
        [48209, "Newsletter unsubscribe", "Martin Hofer", "martin.hofer@mail.example", "email", "low", "solved", "Luis", "2026-08-27T19:15:00Z", "2026-08-28T07:10:00Z"],
        [48205, "Installation appointment", "Fatima El Amrani", "fatima.elamrani@mail.example", "email", "normal", "pending", "Priya", "2026-08-27T12:40:00Z", "2026-08-27T13:22:00Z"],
        [48202, "Oven timer resets itself", "Oliver Grant", "oliver.grant@mail.example", "chat", "normal", "open", "Dana", "2026-08-27T10:21:00Z", "2026-08-27T10:25:00Z"],
        [48198, "Bulk order for our canteen", "Beate Schuster", "b.schuster@kantine-nord.example", "email", "low", "open", null, "2026-08-26T15:56:00Z", null],
        [48195, "Wrong colour delivered", "Chloé Martin", "chloe.martin@mail.example", "web_form", "normal", "solved", "Luis", "2026-08-26T09:33:00Z", "2026-08-26T11:02:00Z"],
        [48190, "Double charge on my card", "Henrik Olsen", "henrik.olsen@mail.example", "email", "high", "open", "Priya", "2026-08-25T13:30:00Z", "2026-08-25T14:05:00Z"],
    ].map(([number, subject, name, email, channel, priority, status, assignee, createdAt, firstReplyAt]) => ({
        number, subject, customer: { name, email }, channel, priority, status, assignee, createdAt, firstReplyAt,
    }));

    return {
        listTickets({ status, priority, page = 1 } = {}) {
            const found = tickets.filter(t => (!status || t.status === status) && (!priority || t.priority === priority));
            return {
                tickets: found.slice((page - 1) * 25, page * 25),
                nextPage: page * 25 < found.length ? page + 1 : null,
            };
        },
    };
}
