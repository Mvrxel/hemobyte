(now) => {
    const row = (number, customerName, kind, receivedOn, channel, status, answerBy, answeredOn, note) => ({
        id: "PR-" + number,
        customerName,
        customerEmail: customerName.toLowerCase().replace(" ", ".") + "@mailbox.example",
        kind,
        receivedOn,
        channel,
        status,
        answerBy,
        answeredOn,
        note,
    });
    const requests = [
        row(33, "Gwen Tallis", "copy", "2026-08-03", "email", "answered", "2026-09-03", "2026-08-19", null),
        row(34, "Olivia Marchetti", "deletion", "2026-08-21", "web_form", "answered", "2026-09-21", "2026-08-24", null),
        row(35, "Bernard Hume", "correction", "2026-09-08", "phone", "answered", null, "2026-09-08", "New address, changed during the call"),
        row(36, "Saskia Vane", "copy", "2026-09-29", "letter", "withdrawn", null, null, "Only wanted her last invoice"),
        row(37, "Edwin Achebe", "deletion", "2026-10-06", "web_form", "answered", "2026-11-06", "2026-10-30", null),
        row(38, "Lorna Bisset", "copy", "2026-10-31", "email", "open", null, null, null),
        row(39, "Harvey Quill", "deletion", "2026-11-09", "web_form", "open", "2026-12-09", null, "Asked him which of the two accounts he means"),
        row(40, "Mina Castellan", "copy", "2026-11-12", "web_form", "open", null, null, null),
        row(41, "Trevor Oduya", "correction", "2026-11-16", "email", "answered", null, "2026-11-17", null),
        row(42, "Philippa Strode", "copy", "2026-11-19", "letter", "open", "2026-12-21", null, null),
        row(43, "Dilys Rowe", "deletion", "2026-11-25", "web_form", "open", null, null, null),
        row(44, "Kenneth Abara", "copy", "2026-11-27", "email", "open", null, null, "Also asks where we got his phone number"),
        row(45, "Yvette Lomax", "deletion", "2026-12-01", "web_form", "open", null, null, null),
        row(46, "Yvette Lomax", "deletion", "2026-12-01", "web_form", "withdrawn", null, null, "Sent the form twice"),
        row(47, "Rufus Tennant", "copy", "2026-12-04", "email", "open", null, null, null),
        row(48, "Beatrix Olin", "correction", "2026-12-07", "phone", "open", null, null, "Name change after wedding"),
    ];
    const holidays = [
        { date: "2026-01-01", name: "New Year's Day" },
        { date: "2026-04-03", name: "Good Friday" },
        { date: "2026-04-06", name: "Easter Monday" },
        { date: "2026-05-04", name: "Early May bank holiday" },
        { date: "2026-05-25", name: "Spring bank holiday" },
        { date: "2026-08-31", name: "Summer bank holiday" },
        { date: "2026-12-25", name: "Christmas Day" },
        { date: "2026-12-28", name: "Boxing Day (in lieu)" },
        { date: "2027-01-01", name: "New Year's Day" },
        { date: "2027-03-26", name: "Good Friday" },
        { date: "2027-03-29", name: "Easter Monday" },
        { date: "2027-05-03", name: "Early May bank holiday" },
        { date: "2027-05-31", name: "Spring bank holiday" },
        { date: "2027-08-30", name: "Summer bank holiday" },
        { date: "2027-12-27", name: "Christmas Day (in lieu)" },
        { date: "2027-12-28", name: "Boxing Day (in lieu)" },
    ];
    return {
        listPrivacyRequests({ status } = {}) {
            return { requests: requests.filter(r => !status || r.status === status).map(r => ({ ...r })) };
        },
        listBankHolidays({ year }) {
            const found = holidays.filter(h => h.date.slice(0, 4) === String(year));
            if (!found.length) throw new Error("No bank holidays published for " + year);
            return { holidays: found };
        },
        updatePrivacyRequest({ id, answerBy, status, note }) {
            const found = requests.find(r => r.id === id);
            if (!found) throw new Error("No data request with id " + id);
            if (answerBy !== undefined) {
                if (String(answerBy).length !== 10) throw new Error("answerBy must be YYYY-MM-DD");
                found.answerBy = answerBy;
            }
            if (status !== undefined) found.status = status;
            if (note !== undefined) found.note = note;
            return { ...found };
        },
    };
}
