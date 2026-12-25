(now) => {
    const issue = (number, title, type, milestone, resolution, createdAt, closedAt) => ({
        key: "FERN-" + number,
        title: title,
        type: type,
        state: closedAt ? "closed" : "open",
        resolution: resolution,
        milestone: milestone,
        createdAt: createdAt,
        closedAt: closedAt,
    });
    const issues = [
        issue(171, "Plant list jumps to the top after editing", "bug", "2.3", "done", "2026-01-08T10:12:00Z", "2026-02-02T16:40:00Z"),
        issue(174, "Remember the last room that was open", "feature", "2.3", "done", "2026-01-11T19:03:00Z", "2026-02-04T11:25:00Z"),
        issue(179, "Fertiliser reminder ignores the winter pause", "bug", "2.3", "done", "2026-01-19T08:44:00Z", "2026-02-09T09:58:00Z"),
        issue(183, "Print a watering plan for the neighbours", "feature", "2.5", null, "2026-01-27T17:30:00Z", null),
        issue(189, "Photos appear upside down when added from the gallery", "bug", "2.4", "done", "2026-02-16T12:02:00Z", "2026-03-18T10:47:00Z"),
        issue(191, "Share a plant with another household", "feature", "2.4", "done", "2026-02-20T20:21:00Z", "2026-04-10T15:05:00Z"),
        issue(194, "Crash when deleting a room that still has plants in it", "bug", "2.4", "done", "2026-02-25T09:37:00Z", "2026-03-12T08:30:00Z"),
        issue(195, "Watch app", "feature", "2.4", "wont_do", "2026-02-26T18:55:00Z", "2026-03-20T17:10:00Z"),
        issue(198, "Dark mode", "feature", "2.4", "done", "2026-03-02T21:14:00Z", "2026-04-14T12:33:00Z"),
        issue(200, "Renew the app store certificate", "chore", "2.4", "done", "2026-03-04T09:00:00Z", "2026-03-04T09:40:00Z"),
        issue(203, "Export leaves out notes with line breaks", "bug", "2.4", "done", "2026-03-09T14:26:00Z", "2026-03-27T16:18:00Z"),
        issue(204, "Tablet layout for the calendar", "feature", "2.5", null, "2026-03-10T11:11:00Z", null),
        issue(207, "Search does not find plants by their Latin name", "bug", "2.4", "done", "2026-03-15T16:49:00Z", "2026-04-02T10:02:00Z"),
        issue(208, "Typing mistake on the welcome screen", "bug", "2.4", "done", "2026-03-16T08:08:00Z", "2026-03-16T08:20:00Z"),
        issue(212, "Reminder sound cannot be changed", "bug", "2.5", null, "2026-03-29T19:32:00Z", null),
        issue(213, "Watering reminder comes an hour late after the clocks change", "bug", "2.4", "done", "2026-03-30T07:15:00Z", "2026-04-07T13:20:00Z"),
        issue(215, "Pest and disease guide", "feature", null, null, "2026-04-05T13:45:00Z", null),
        issue(217, "Sign-in email lands in the spam folder", "bug", "2.5", null, "2026-04-12T07:51:00Z", null),
    ];
    const ticket = (id, receivedAt, requesterName, requesterEmail, subject, issueNumber, status) => ({
        id: id,
        subject: subject,
        requesterName: requesterName,
        requesterEmail: requesterEmail,
        receivedAt: receivedAt,
        status: status,
        issueKey: issueNumber ? "FERN-" + issueNumber : null,
    });
    const tickets = [
        ticket(5108, "2026-01-08T09:20:00Z", "Gareth Pugh", "gareth.pugh@example.com", "List keeps jumping", 171, "closed"),
        ticket(5113, "2026-01-18T21:02:00Z", "Yuki Tanabe", "yuki.tanabe@example.net", "Told to feed my cactus in January??", 179, "closed"),
        ticket(5119, "2026-01-27T16:58:00Z", "Annelies Vos", "annelies.vos@example.org", "Paper list for my neighbour", 183, "answered"),
        ticket(5124, "2026-02-03T10:33:00Z", null, "billing@example.com", "Invoice for January", null, "closed"),
        ticket(5131, "2026-02-16T11:40:00Z", "Sofia Lindgren", "sofia.lindgren@example.net", "My monstera is standing on its head", 189, "answered"),
        ticket(5134, "2026-02-18T07:26:00Z", "Bill Ferreira", "bferreira@example.com", "Upside-down pictures", 189, "closed"),
        ticket(5138, "2026-02-20T19:47:00Z", "Annelies Vos", "annelies.vos@example.org", "Can my sister see my plants too?", 191, "answered"),
        ticket(5141, "2026-02-25T08:59:00Z", "Hamid Rahimi", "hamid.rahimi@example.net", "App closes itself when I delete the balcony", 194, "closed"),
        ticket(5142, "2026-02-26T18:31:00Z", "Clara Nyberg", "clara.nyberg@example.com", "Is there something for my watch?", 195, "closed"),
        ticket(5147, "2026-03-02T20:50:00Z", null, "jt.hollis@example.org", "too bright at night", 198, "answered"),
        ticket(5150, "2026-03-05T22:17:00Z", "Sofia Lindgren", "sofia.lindgren@example.net", "Dark mode please!", 198, "answered"),
        ticket(5153, "2026-03-09T13:58:00Z", "Dr. Ruth Eberle", "r.eberle@example.com", "Notes missing in the export file", 203, "answered"),
        ticket(5156, "2026-03-10T10:42:00Z", "Pieter Maas", "pieter.maas@example.net", "Calendar on my tablet", 204, "answered"),
        ticket(5160, "2026-03-15T15:36:00Z", "Dr. Ruth Eberle", "r.eberle@example.com", "Searching for Ficus lyrata finds nothing", 207, "closed"),
        ticket(5163, "2026-03-19T06:48:00Z", "Tomasz Wrona", "tomasz.wrona@example.org", "How do I change my password?", null, "closed"),
        ticket(5169, "2026-03-29T18:55:00Z", "Clara Nyberg", "clara.nyberg@example.com", "Another sound for the reminder", 212, "answered"),
        ticket(5170, "2026-03-30T06:41:00Z", "Marek Horak", "marek.horak@example.com", "Reminder at 9 instead of 8", 213, "closed"),
        ticket(5171, "2026-03-30T08:05:00Z", "Ellen Whitcombe", "ellen.whitcombe@example.net", "Reminders are late since Sunday", 213, "answered"),
        ticket(5174, "2026-04-01T07:12:00Z", "Marek Horak", "marek.horak@example.com", "Still an hour late", 213, "answered"),
        ticket(5178, "2026-04-05T12:30:00Z", "Yuki Tanabe", "yuki.tanabe@example.net", "What are these white dots on the leaves?", 215, "answered"),
        ticket(5182, "2026-04-12T07:03:00Z", "Lorna Baptiste", "lorna.baptiste@example.org", "Did not get the sign-in mail", 217, "answered"),
        ticket(5185, "2026-04-17T17:44:00Z", "Pieter Maas", "pieter.maas@example.net", "Refund for the second subscription", null, "new"),
        ticket(5187, "2026-04-20T09:29:00Z", "Lorna Baptiste", "lorna.baptiste@example.org", "Thank you, works now", 217, "new"),
    ];
    return {
        listIssues({ milestone, state }) {
            return issues.filter(i => (!milestone || i.milestone === milestone) && (!state || i.state === state));
        },
        listTickets({ status, issueKey }) {
            return tickets.filter(t => (!status || t.status === status) && (!issueKey || t.issueKey === issueKey));
        },
    };
}
