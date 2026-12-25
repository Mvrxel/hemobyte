(now) => {
    const labels = [
        { name: "FOI", description: "Requests under the Freedom of Information Act" },
        { name: "EIR", description: "Requests for environmental information" },
        { name: "Subject access", description: "People asking for their own data" },
        { name: "Complaint", description: null },
        { name: "Press", description: "Goes to the media team" },
        { name: "Internal review", description: "Sender is unhappy with an answer" },
    ];
    const rows = [
        ["2026-04-20T14:51:00Z", "Bin collection missed again", "Doreen Pell", "d.pell@quickpost.example", ["Complaint"], "new", null, 1, "2026-04-20T14:51:00Z"],
        ["2026-04-20T08:30:00Z", "FOI: spending on agency staff 2023 to 2025", "Marcus Eddy", "marcus.eddy@openrecords.example", ["FOI"], "new", null, 1, "2026-04-20T08:30:00Z"],
        ["2026-04-17T15:55:00Z", "Freedom of information request, parking fines Mill Street", "Sunita Bhatt", "sunita.bhatt@homemail.example", ["FOI"], "new", null, 1, "2026-04-17T15:55:00Z"],
        ["2026-04-17T10:02:00Z", "Interview with the leader of the council", "Harrowmere Gazette", "newsdesk@harrowmeregazette.example", ["Press"], "answered", "Lorna Finch", 3, "2026-04-17T13:40:00Z"],
        ["2026-04-16T09:20:00Z", "My housing file", "Terence Oyelaran", "t.oyelaran@homemail.example", ["Subject access"], "in_progress", "Adeel Hussain", 2, "2026-04-16T11:00:00Z"],
        ["2026-04-14T12:44:00Z", "Tree survey for Abbot's Wood", "Friends of Abbot's Wood", "hello@abbotswood.example", ["EIR"], "in_progress", "Lorna Finch", 2, "2026-04-15T09:05:00Z"],
        ["2026-04-11T18:26:00Z", "FOI request: empty council properties", null, "k_whitlock81@quickpost.example", ["FOI"], "new", null, 1, "2026-04-11T18:26:00Z"],
        ["2026-04-09T11:15:00Z", "Request for information about school catering contract", "Bright Plate Catering", "tenders@brightplate.example", ["FOI"], "answered", "Adeel Hussain", 4, "2026-04-17T10:22:00Z"],
        ["2026-04-08T09:48:00Z", "Information request: number of taxi licences", "Imran Sadiq", "imran.sadiq@cabfleet.example", ["FOI"], "in_progress", "Adeel Hussain", 2, "2026-04-09T08:30:00Z"],
        ["2026-04-07T16:33:00Z", "Noise from the leisure centre", "Patrick Dunmore", "pdunmore@westnet.example", ["Complaint"], "answered", "Lorna Finch", 2, "2026-04-10T09:12:00Z"],
        ["2026-04-01T23:25:00Z", "FOI request re: potholes on Station Road", "Gareth Lyle", "gareth.lyle@homemail.example", ["FOI"], "in_progress", "Lorna Finch", 3, "2026-04-14T10:41:00Z"],
        ["2026-04-01T08:17:00Z", "FOI: mobile phone contracts", "Telecom Research Desk", "requests@telecomdesk.example", ["FOI"], "answered", "Adeel Hussain", 3, "2026-04-20T15:02:00Z"],
        ["2026-03-31T13:09:00Z", "Not happy with your reply on library closures", "Olive Santry", "olive.santry@westnet.example", ["Internal review"], "in_progress", "Lorna Finch", 5, "2026-04-15T14:20:00Z"],
        ["2026-03-29T17:20:00Z", "Freedom of Information: cost of the new council website", "Bridget Amory", "bridget.amory@quickpost.example", ["FOI"], "in_progress", "Adeel Hussain", 2, "2026-03-30T09:10:00Z"],
        ["2026-03-27T10:58:00Z", "FOI request, CCTV cameras in the town centre", "Owen Tadlow", "owen.tadlow@homemail.example", ["FOI"], "withdrawn", "Lorna Finch", 3, "2026-04-02T12:12:00Z"],
        ["2026-03-26T14:03:00Z", "Air quality readings near the primary school", "Dr Hannah Reeve", "h.reeve@airwatch.example", ["EIR"], "answered", "Lorna Finch", 3, "2026-04-13T16:00:00Z"],
        ["2026-03-24T11:30:00Z", "Request under the FOI Act: staff sickness days", "Callum Brierley", "callum.brierley@unionvoice.example", ["FOI"], "in_progress", "Adeel Hussain", 4, "2026-04-16T09:44:00Z"],
        ["2026-03-23T09:36:00Z", "FOI: business rates relief list", "Rateable Ltd", "data@rateable.example", ["FOI"], "answered", "Adeel Hussain", 2, "2026-03-31T11:18:00Z"],
        ["2026-03-20T09:05:00Z", "FOI request: school admission appeals 2025", "Natalie Kerr", "natalie.kerr@westnet.example", ["FOI"], "in_progress", "Lorna Finch", 2, "2026-03-23T10:00:00Z"],
        ["2026-03-19T15:40:00Z", "Information on contracts with Penhale Security", "Sam Whitcombe", "sam.whitcombe@openrecords.example", ["FOI", "Press"], "in_progress", "Lorna Finch", 3, "2026-04-08T13:27:00Z"],
        ["2026-03-18T12:22:00Z", "FOI, number of homelessness applications", "Shelter Watch", "research@shelterwatch.example", ["FOI"], "answered", "Adeel Hussain", 3, "2026-04-14T15:35:00Z"],
        ["2026-03-17T10:47:00Z", "Copy of my council tax letters", "Joyce Abernethy", "joyce.abernethy@homemail.example", ["Subject access"], "answered", "Adeel Hussain", 2, "2026-04-01T09:00:00Z"],
        ["2026-03-16T10:12:00Z", "Freedom of information request about consultants' fees", "Denise Falk", "denise.falk@quickpost.example", ["FOI"], "in_progress", "Adeel Hussain", 5, "2026-04-17T16:48:00Z"],
        ["2026-03-13T16:05:00Z", "FOI: allotment waiting list", "Reg Tunnicliffe", "reg.tunnicliffe@westnet.example", ["FOI"], "answered", "Lorna Finch", 2, "2026-03-25T10:30:00Z"],
        ["2026-03-12T08:52:00Z", "FOI request: councillors' expenses", "Marcus Eddy", "marcus.eddy@openrecords.example", ["FOI"], "answered", "Lorna Finch", 4, "2026-04-10T14:14:00Z"],
        ["2026-03-10T13:31:00Z", "Flooding at the underpass", "Kerry Maddox", "kerry.maddox@homemail.example", ["Complaint"], "answered", "Lorna Finch", 3, "2026-03-12T11:00:00Z"],
        ["2026-03-05T11:19:00Z", "FOI: lease cars", "Fleet Insight", "foi@fleetinsight.example", ["FOI"], "withdrawn", "Adeel Hussain", 2, "2026-03-09T09:25:00Z"],
        ["2026-03-03T09:41:00Z", "Request for information, playground inspections", "Lisa Corrigan", "lisa.corrigan@quickpost.example", ["FOI"], "answered", "Lorna Finch", 3, "2026-03-27T15:50:00Z"],
    ];
    const conversations = rows.map(([receivedAt, subject, requesterName, requesterAddress, names, status, assignee, messageCount, lastMessageAt], i) => ({
        id: "cnv_" + (48210 - i * 9), subject, requesterName, requesterAddress, labels: names, status, assignee, messageCount, receivedAt, lastMessageAt,
    }));

    const england = [
        ["2025-01-01", "New Year's Day"], ["2025-04-18", "Good Friday"], ["2025-04-21", "Easter Monday"], ["2025-05-05", "Early May bank holiday"],
        ["2025-05-26", "Spring bank holiday"], ["2025-08-25", "Summer bank holiday"], ["2025-12-25", "Christmas Day"], ["2025-12-26", "Boxing Day"],
        ["2026-01-01", "New Year's Day"], ["2026-04-03", "Good Friday"], ["2026-04-06", "Easter Monday"], ["2026-05-04", "Early May bank holiday"],
        ["2026-05-25", "Spring bank holiday"], ["2026-08-31", "Summer bank holiday"], ["2026-12-25", "Christmas Day"], ["2026-12-28", "Boxing Day (substitute day)"],
        ["2027-01-01", "New Year's Day"], ["2027-03-26", "Good Friday"], ["2027-03-29", "Easter Monday"], ["2027-05-03", "Early May bank holiday"],
        ["2027-05-31", "Spring bank holiday"], ["2027-08-30", "Summer bank holiday"], ["2027-12-27", "Christmas Day (substitute day)"], ["2027-12-28", "Boxing Day (substitute day)"],
    ];
    const scotland = [
        ["2025-01-01", "New Year's Day"], ["2025-01-02", "2nd January"], ["2025-04-18", "Good Friday"], ["2025-05-05", "Early May bank holiday"],
        ["2025-05-26", "Spring bank holiday"], ["2025-08-04", "Summer bank holiday"], ["2025-12-01", "St Andrew's Day (substitute day)"],
        ["2025-12-25", "Christmas Day"], ["2025-12-26", "Boxing Day"],
        ["2026-01-01", "New Year's Day"], ["2026-01-02", "2nd January"], ["2026-04-03", "Good Friday"], ["2026-05-04", "Early May bank holiday"],
        ["2026-05-25", "Spring bank holiday"], ["2026-08-03", "Summer bank holiday"], ["2026-11-30", "St Andrew's Day"],
        ["2026-12-25", "Christmas Day"], ["2026-12-28", "Boxing Day (substitute day)"],
        ["2027-01-01", "New Year's Day"], ["2027-01-04", "2nd January (substitute day)"], ["2027-03-26", "Good Friday"], ["2027-05-03", "Early May bank holiday"],
        ["2027-05-31", "Spring bank holiday"], ["2027-08-02", "Summer bank holiday"], ["2027-11-30", "St Andrew's Day"],
        ["2027-12-27", "Christmas Day (substitute day)"], ["2027-12-28", "Boxing Day (substitute day)"],
    ];
    const northernIreland = [
        ...england,
        ["2025-03-17", "St Patrick's Day"], ["2025-07-14", "Battle of the Boyne (substitute day)"],
        ["2026-03-17", "St Patrick's Day"], ["2026-07-13", "Battle of the Boyne (substitute day)"],
        ["2027-03-17", "St Patrick's Day"], ["2027-07-12", "Battle of the Boyne"],
    ].sort((a, b) => a[0] < b[0] ? -1 : 1);
    const holidays = { "england-and-wales": england, "scotland": scotland, "northern-ireland": northernIreland };

    return {
        listConversations({ label, status, page = 1 } = {}) {
            const found = conversations.filter(c => (!label || c.labels.indexOf(label) >= 0) && (!status || c.status === status));
            return { conversations: found.slice((page - 1) * 10, page * 10), total: found.length, nextPage: page * 10 < found.length ? page + 1 : null };
        },
        listLabels() {
            return labels;
        },
        getBankHolidays({ division }) {
            if (!holidays[division]) throw new Error("Unknown division: " + division);
            return holidays[division].map(([date, title]) => ({ date, title }));
        },
    };
}
