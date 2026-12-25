(now) => {
    const reasons = {
        "unknown": ["failed", "5.1.1", "smtp; 550 5.1.1 The email account that you tried to reach\n    does not exist. Please check the address for typing errors."],
        "nobody": ["failed", "5.1.1", "smtp; 550 5.1.1 User unknown"],
        "no domain": ["failed", "5.1.2", "smtp; 550 5.1.2 Host or domain name not found"],
        "no host": ["failed", "5.4.4", "dns; Host or domain name not found. Name service error\n    for name=oldtownbooks.example type=MX: Host not found"],
        "disabled": ["failed", "5.2.1", "smtp; 550 5.2.1 The mailbox is disabled and does not\n    accept messages"],
        "full": ["failed", "5.2.2", "smtp; 552 5.2.2 Mailbox full, quota exceeded"],
        "full, waiting": ["delayed", "4.2.2", "smtp; 452 4.2.2 Mailbox full, try again later"],
        "waiting": ["delayed", "4.4.1", "smtp; connect to mail server: Connection timed out"],
    };
    const own = "mailer-daemon@mx1.civicpensions.example";
    // time, server, recipients with reasons
    const bounces = [
        ["2026-04-08T09:14:00Z", own, "Your annual statement 2025", [["liam.corcoran@homemail.example", "unknown"]]],
        ["2026-04-08T09:20:00Z", "postmaster@quickpost.example", "Your annual statement 2025", [["bernie.lacey@quickpost.example", "disabled"]]],
        ["2026-05-11T09:06:00Z", own, null, [["maeve.odonnell@lakelandmail.example", "nobody"]]],
        ["2026-05-11T09:06:00Z", "postmaster@homemail.example", null, [["noreen_walsh@homemail.example", "unknown"], ["tom.walsh@homemail.example", "unknown"]]],
        ["2026-05-11T09:07:00Z", own, null, [["p.gallagher47@westnetmail.example", "nobody"]]],
        ["2026-05-11T09:07:00Z", "postmaster@homemail.example", null, [["michael.hession@homemail.example", "full"]]],
        ["2026-05-11T09:09:00Z", own, null, [["dermot@keaneandsons.example", "no domain"]]],
        ["2026-05-11T09:11:00Z", "postmaster@quickpost.example", null, [["jjmurphy@quickpost.example", "nobody"]]],
        ["2026-05-11T09:12:00Z", own, null, [["una.kilbride@westnetmail.example", "full"]]],
        ["2026-05-11T09:15:00Z", "postmaster@homemail.example", null, [["kathleen.byrne@homemail.example", "disabled"]]],
        ["2026-05-11T09:18:00Z", own, null, [["s.mcgrath@lakelandmail.example", "nobody"]]],
        ["2026-05-11T13:05:00Z", own, null, [["aoife.brennan@oldtownbooks.example", "waiting"]]],
        ["2026-05-11T13:05:00Z", own, null, [["patricia.lally@shannonside.example", "waiting"], ["colm.deasy@shannonside.example", "waiting"]]],
        ["2026-05-11T13:08:00Z", own, null, [["gerard.nolan@lakelandmail.example", "full, waiting"]]],
        ["2026-05-11T13:10:00Z", own, null, [["brendan.tierney@corribcable.example", "waiting"]]],
        ["2026-05-11T15:32:00Z", "postmaster@quickpost.example", null, [["fintan.roche@quickpost.example", "disabled"]]],
        ["2026-05-12T09:05:00Z", own, null, [["patricia.lally@shannonside.example", "waiting"], ["colm.deasy@shannonside.example", "waiting"]]],
        ["2026-05-12T10:41:00Z", own, null, [["eileen.fahy@westnetmail.example", "nobody"]]],
        ["2026-05-12T11:27:00Z", "postmaster@quickpost.example", null, [["jjmurphy@quickpost.example", "nobody"]]],
        ["2026-05-12T16:50:00Z", own, null, [["rosaleen.quirke@ballinamail.example", "waiting"]]],
        ["2026-05-13T09:07:00Z", own, null, [["aoife.brennan@oldtownbooks.example", "no host"]]],
        ["2026-05-13T14:19:00Z", own, null, [["brendan.tierney@corribcable.example", "nobody"]]],
    ];
    const invitation = "Invitation: Pensioners' Summer Day on 18 June";
    const others = [
        ["2026-05-08T14:02:00Z", "Declan Foley", "declan.foley@civicpensions.example", "Final guest list", "Hi Grainne, the final list has 612 names with a mail address, the rest gets a letter. Declan"],
        ["2026-05-11T09:31:00Z", "Mary Tuohy", "mary.tuohy@homemail.example", "Re: " + invitation, "Thank you, I will come with my husband. Is there parking for disabled visitors? Mary Tuohy"],
        ["2026-05-11T10:04:00Z", "Sean Curley", "sean.curley@westnetmail.example", "Automatic reply: " + invitation, "I am in Spain until the end of May and read my mail now and then."],
        ["2026-05-11T11:48:00Z", "Philomena Joyce", "philomena.joyce@lakelandmail.example", "Re: " + invitation, "Lovely, please put me down for the boat trip. My new address is philjoyce@quickpost.example from June on."],
        ["2026-05-11T16:12:00Z", null, "events@lakesidehotel.example", "Your booking for 18 June", "Dear Ms Hanley, we confirm the hall and the terrace for 18 June, 250 people."],
        ["2026-05-12T08:20:00Z", "Declan Foley", "declan.foley@civicpensions.example", "Bounces", "Hi Grainne, if you send me the addresses that failed I can look up the phone numbers. Declan"],
        ["2026-05-12T12:55:00Z", "Tony Griffin", "tony.griffin@homemail.example", "Re: " + invitation, "Can't make it this year, sorry. Best wishes to all, Tony"],
        ["2026-05-13T09:44:00Z", "Breda Scully", "breda.scully@quickpost.example", "Re: " + invitation, "Count me in! Breda"],
        ["2026-05-13T17:30:00Z", "IT Service", "it-service@civicpensions.example", "Password expires in 7 days", "Your password expires on 20 May. You can change it at any time."],
        ["2026-05-14T07:15:00Z", "Lakeside Coaches", "office@lakesidecoaches.example", "Offer for two buses", "Dear Ms Hanley, please find our offer for two buses on 18 June below: 1,180 euros in total."],
    ];

    const report = (server, recipients) => ["Reporting-MTA: dns; " + server.slice(server.indexOf("@") + 1)]
        .concat(recipients.map(([address, reason]) => {
            const [action, status, code] = reasons[reason];
            return "Final-Recipient: rfc822; " + address + "\nAction: " + action + "\nStatus: " + status + "\nDiagnostic-Code: " + code;
        })).join("\n\n") + "\n";

    const messages = [];
    bounces.forEach(([receivedAt, server, subject, recipients]) => {
        const delayed = reasons[recipients[0][1]][0] === "delayed";
        const intro = delayed
            ? "This is a warning only. You do not need to send your message again.\n\nYour message \"" + (subject || invitation) + "\" could not be delivered yet. We will keep trying for up to 5 days."
            : "I'm sorry to have to inform you that your message \"" + (subject || invitation) + "\" could not be delivered to one or more recipients.";
        messages.push({
            from: { name: "Mail Delivery System", address: server },
            subject: delayed ? "Delivery delayed: " + (subject || invitation) : "Undelivered mail returned to sender",
            receivedAt,
            parts: [{ contentType: "text/plain", text: intro }, { contentType: "message/delivery-status", text: report(server, recipients) }],
        });
    });
    others.forEach(([receivedAt, name, address, subject, text]) => messages.push({
        from: { name, address }, subject, receivedAt, parts: [{ contentType: "text/plain", text }],
    }));
    messages.sort((a, b) => a.receivedAt < b.receivedAt ? 1 : a.receivedAt > b.receivedAt ? -1 : 0);
    const inbox = messages.map((m, i) => ({
        id: "in-" + (5890 - i * 3), from: m.from, subject: m.subject, receivedAt: m.receivedAt, isRead: i > 6, preview: m.parts[0].text.slice(0, 60), parts: m.parts,
    }));

    return {
        listInbox({ from = "", receivedFrom, page = 1 } = {}) {
            const found = inbox.filter(m => m.from.address.indexOf(from.toLowerCase()) >= 0 && (!receivedFrom || m.receivedAt >= receivedFrom));
            return { messages: found.slice((page - 1) * 25, page * 25).map(({ parts, ...summary }) => summary), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        getMessage({ id }) {
            const message = inbox.filter(m => m.id === id)[0];
            if (!message) throw new Error("Message not found: " + id);
            return message;
        },
    };
}
