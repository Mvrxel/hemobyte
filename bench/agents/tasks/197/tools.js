(now) => {
    const tickets = [
        {
            id: 88197, subject: "Wrong photo on my licence", status: "open",
            requester: { id: "u_50931", name: "Teresa Mallon", email: "teresa.mallon@mail.example" },
            assignee: { id: "a_17", name: "Joanne Pettifer" },
            applicationNumber: "DL-2026-0398816", createdAt: "2026-07-17T09:12:00Z",
            messages: [{ author: "customer", sentAt: "2026-07-17T09:12:00Z", text: "The licence came today, but the photo is not of me. What do I do?" }],
        },
        {
            id: 88213, subject: "Where is my new licence??", status: "open",
            requester: { id: "u_50977", name: "Emeka Okafor", email: "emeka.okafor@mail.example" },
            assignee: { id: "a_22", name: "Ruth Callender" },
            applicationNumber: "DL-2026-0417732", createdAt: "2026-07-14T07:48:00Z",
            messages: [
                { author: "customer", sentAt: "2026-07-14T07:48:00Z", text: "I sent my renewal at the start of June and you said I would have the licence by 10 July. Nothing has come. I drive for work, so I need to know when I get it." },
                { author: "agent", sentAt: "2026-07-14T10:20:00Z", text: "Thank you for your message. I am asking the production team and will write to you again.\n\nRuth Callender" },
                { author: "customer", sentAt: "2026-07-20T18:05:00Z", text: "Another week and still no news. Please can someone tell me what is going on." },
            ],
        },
    ];
    const macros = [
        {
            id: "m_104", name: "Licence delayed", updatedOn: "2026-05-06",
            body: "Dear {{title}} {{last_name}},\n\nThank you for your message about application {{application_number}}, which we received on {{received_on}}.\n\nI am sorry that your licence is taking longer than we promised. The reason is {{delay_reason}}. We now expect to post it to you on {{expected_on}}.\n\nYou do not need to do anything. If your address changes before {{expected_on}}, please let us know.\n\nKind regards\n{{agent_name}}\nLicence Services",
        },
        {
            id: "m_105", name: "Licence delayed - second notice", updatedOn: "2025-11-19",
            body: "Dear {{title}} {{last_name}},\n\nI am writing again about application {{application_number}}. I am very sorry, but the date we gave you has moved once more. We now expect to post your licence on {{expected_on}}.\n\nKind regards\n{{agent_name}}\nLicence Services",
        },
        {
            id: "m_118", name: "Temporary certificate", updatedOn: "2026-02-23",
            body: "If you need proof that you may drive while you wait, we can send you a temporary certificate free of charge. It is valid for 90 days. Call 0300 555 0136 and give the number {{application_number}}.",
        },
        {
            id: "m_131", name: "Licence posted", updatedOn: "2026-01-12",
            body: "Dear {{title}} {{last_name}},\n\nGood news: your licence is in the post and should reach you within five working days.\n\nKind regards\n{{agent_name}}\nLicence Services",
        },
    ];
    const applications = [
        {
            number: "DL-2026-0398816", kind: "replacement",
            applicant: { title: "Ms", firstName: "Teresa", lastName: "Mallon", dateOfBirth: "1984-02-09" },
            receivedOn: "2026-05-26", stage: "posted", promisedOn: "2026-07-16", delay: null,
        },
        {
            number: "DL-2026-0417732", kind: "renewal",
            applicant: { title: "Mr", firstName: "Emeka", lastName: "Okafor", dateOfBirth: "1979-10-30" },
            receivedOn: "2026-06-04", stage: "in_production", promisedOn: "2026-07-10",
            delay: { reason: "a shortage of blank cards at our printer", newExpectedOn: "2026-08-14", recordedOn: "2026-07-20" },
        },
    ];
    let sent = 0;

    return {
        getTicket({ ticketId }) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (!ticket) throw new Error("Ticket " + ticketId + " not found");
            return { ...ticket, messages: ticket.messages.slice() };
        },
        searchMacros({ name }) {
            return { macros: macros.filter(m => m.name.toLowerCase().indexOf(name.trim().toLowerCase()) >= 0) };
        },
        getApplication({ applicationNumber }) {
            const application = applications.find(a => a.number === applicationNumber);
            if (!application) throw new Error("Application " + applicationNumber + " not found");
            return application;
        },
        sendReply({ ticketId, body, newStatus }) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (!ticket) throw new Error("Ticket " + ticketId + " not found");
            if (typeof body !== "string" || body.trim() === "") throw new Error("The reply is empty");
            if (["open", "pending", "solved"].indexOf(newStatus) < 0) throw new Error("Unknown status " + newStatus);
            sent++;
            ticket.status = newStatus;
            ticket.messages.push({ author: "agent", sentAt: "2026-07-21T13:30:00Z", text: body });
            return { messageId: "out_" + (640210 + sent), ticketId, status: newStatus };
        },
    };
}
