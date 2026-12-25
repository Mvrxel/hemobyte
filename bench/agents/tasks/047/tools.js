(now) => {
    const rows = [
        ["q_fin", 48213, "Instalment plan for tuition fees", "Hannah Whitlock", "new", "normal", null, "2026-09-22T08:41:00+01:00"],
        ["q_adm", 48210, "Deferring my place to 2027", "Oscar Lindqvist", "new", "normal", null, "2026-09-22T08:15:00+01:00"],
        ["q_fin", 48206, "Loan payment not showing in my account", "Tobi Adeyemi", "new", "high", null, "2026-09-21T21:36:00+01:00"],
        ["q_fin", 48199, "Cheap designer watches", "promo8841", "closed", "low", null, "2026-09-21T19:02:00+01:00"],
        ["q_fin", 48195, "Receipt for accommodation deposit", "Mei Tanaka", "open", "normal", "Lorna Pike", "2026-09-21T16:27:00+01:00"],
        ["q_fin", 48188, "Bursary letter says wrong course", "Jack Prendergast", "new", "normal", null, "2026-09-21T14:50:00+01:00"],
        ["q_it", 48183, "Cannot log in to the library", "Aoife Brennan", "new", "high", null, "2026-09-21T13:33:00+01:00"],
        ["q_fin", 48179, "Fee status: home or international?", "Zeynep Kaya", "waiting_on_student", "high", "Dominic Reyes", "2026-09-21T11:18:00+01:00"],
        ["q_fin", 48172, "Refund for cancelled module", "Ben Hargreaves", "new", "normal", null, "2026-09-21T09:44:00+01:00"],
        ["q_fin", 48164, "Hardship fund application", "Leila Farouk", "open", "high", "Lorna Pike", "2026-09-20T22:10:00+01:00"],
        ["q_fin", 48160, "Sponsor needs an invoice in their name", "Rohan Mehta", "new", "normal", null, "2026-09-20T17:25:00+01:00"],
        ["q_acc", 48157, "Swap rooms in Ellerslie Hall", "Carys Morgan", "new", "low", null, "2026-09-20T12:09:00+01:00"],
        ["q_fin", 48151, "Paid twice by card", "Georgia Stanton", "open", "high", "Dominic Reyes", "2026-09-19T15:31:00+01:00"],
        ["q_fin", 48146, "Council tax exemption certificate", "Luke Fairbairn", "solved", "normal", "Lorna Pike", "2026-09-19T10:58:00+01:00"],
        ["q_fin", 48139, "When is the second instalment due?", "Amira Said", "new", "low", null, "2026-09-18T18:47:00+01:00"],
        ["q_fin", 48131, "Payment link has expired", "Callum Rooney", "solved", "normal", "Dominic Reyes", "2026-09-18T15:12:00+01:00"],
        ["q_fin", 48127, "Scholarship not taken off my fees", "Ngozi Eze", "new", "high", null, "2026-09-18T11:39:00+01:00"],
        ["q_adm", 48122, "Certificate of enrolment for visa", "Diego Navarro", "open", "high", "Priti Shah", "2026-09-18T09:21:00+01:00"],
        ["q_fin", 48115, "Scholarship not taken off my fees", "Ngozi Eze", "closed", "high", null, "2026-09-17T23:54:00+01:00"],
        ["q_fin", 48108, "Student loan: change of bank details", "Ellie Thornton", "new", "normal", null, "2026-09-17T16:03:00+01:00"],
        ["q_fin", 48102, "Bank transfer from abroad, which reference?", "Wei Zhang", "waiting_on_student", "normal", "Lorna Pike", "2026-09-17T10:26:00+01:00"],
        ["q_fin", 48097, "Childcare grant paperwork", "Stacey Oldroyd", "new", "normal", null, "2026-09-16T13:08:00+01:00"],
        ["q_it", 48090, "New phone, need to reset my login code", "Harvey Blunt", "solved", "normal", "Kwame Boateng", "2026-09-16T09:55:00+01:00"],
        ["q_fin", 48084, "Fee invoice missing for part-time MSc", "Patrick Dunne", "open", "normal", "Dominic Reyes", "2026-09-15T14:42:00+01:00"],
        ["q_fin", 48071, "Travel costs for placement in Hull", "Isla McAllister", "new", "low", null, "2026-09-14T17:19:00+01:00"],
        ["q_fin", 48066, "Who do I send my P60 to?", "Marcus Bell", "solved", "low", "Lorna Pike", "2026-09-14T08:37:00+01:00"],
        ["q_fin", 48052, "Refund of overpaid tuition, second request", "Katarzyna Wilk", "new", "high", null, "2026-09-11T12:51:00+01:00"],
        ["q_fin", 48040, "Win a holiday", "newsletter-team", "closed", "low", null, "2026-09-10T03:14:00+01:00"],
        ["q_fin", 48033, "Postgraduate loan and part-time study", "Simon Achterberg", "solved", "normal", "Dominic Reyes", "2026-09-09T11:05:00+01:00"],
        ["q_acc", 48021, "Key deposit from last year", "Freya Dalton", "new", "normal", null, "2026-09-08T10:44:00+01:00"],
        ["q_fin", 47996, "Discount for alumni", "Robert Kinsella", "solved", "low", "Lorna Pike", "2026-09-03T15:22:00+01:00"],
    ];
    const tickets = rows.map(([queueId, number, subject, requesterName, status, priority, assignee, createdAt]) => ({
        queueId,
        ticket: {
            number, subject, requesterName,
            requesterEmail: requesterName.toLowerCase().split(" ").join(".") + "@mail.example",
            status, priority, assignee, createdAt,
            updatedAt: status === "new" || createdAt > "2026-09-21T16:40" ? createdAt : "2026-09-21T16:40:00+01:00",
        },
    }));
    const queueNames = { q_adm: "Admissions", q_fin: "Student Finance", q_acc: "Accommodation", q_it: "IT Help" };

    return {
        listQueues() {
            return {
                queues: Object.keys(queueNames).map(id => ({
                    id,
                    name: queueNames[id],
                    openTickets: tickets.filter(t => t.queueId === id && t.ticket.status !== "solved" && t.ticket.status !== "closed").length,
                })),
            };
        },
        listTickets({ queueId, status }) {
            if (!queueNames[queueId]) throw new Error("Unknown queue " + queueId);
            return { tickets: tickets.filter(t => t.queueId === queueId && (!status || t.ticket.status === status)).map(t => t.ticket) };
        },
    };
}
