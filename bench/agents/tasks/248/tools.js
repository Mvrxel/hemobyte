(now) => {
    const events = [
        ["2026-11-17", "14:00", "15:00", "Paving samples, Ferncliff", "88 Boundary Road, Rocklea", ["dale@ferncliffnursery.com.au"]],
        ["2026-11-18", "09:00", "10:00", "Drawing time", null, []],
        ["2026-11-18", "13:30", "14:30", "Courtyard concept, Teneriffe", "12 Florence Street, Teneriffe", ["p.andreou@woolstorelofts.com.au"]],
        ["2026-11-18", "16:00", "16:30", "Call with Hamish about the retaining wall", "Phone", ["hamish@gablestructural.com.au"]],
        ["2026-11-19", "06:30", "07:30", "Swim", "Centenary Pool", []],
        ["2026-11-19", "08:30", "09:30", "Site walk: courtyard drainage", "41 Latrobe Terrace, Paddington", ["karen.oduya@riverbendstrata.com.au", "luke@riverbendstrata.com.au"]],
        ["2026-11-19", "10:15", "11:15", "Back garden: planting plan", "7 Quinn Street, Bulimba", ["thi.nguyen@example.com", "marc@lockyerbuild.com.au"]],
        ["2026-11-19", "11:45", "12:00", "Order for Bulimba", "Phone", ["dale@ferncliffnursery.com.au"]],
        ["2026-11-19", "13:00", "13:30", "New enquiry: rooftop in Newstead", "https://meet.google.com/pfd-wmya-sce", ["odette.farrugia@example.com"]],
        ["2026-11-19", "14:00", "15:00", "Courtyard concept, second round", "12 Florence Street, Teneriffe", ["p.andreou@woolstorelofts.com.au"], "cancelled"],
        ["2026-11-19", "15:00", "15:45", "Pre-lodgement: street trees", "266 George Street, Brisbane City", ["r.castellano@council.example"]],
        ["2026-11-19", "17:15", "17:45", "Pick up Ollie from cricket", "Langlands Park", []],
        ["2026-11-20", "09:00", "10:00", "Handover Ashgrove", "19 Glenlyon Drive, Ashgrove", ["b.whitford@example.com"]],
    ].map(([day, start, end, title, location, guests, status = "confirmed"], i) => ({
        id: "ev-" + (3310 + i * 3),
        title,
        start: day + "T" + start + ":00+10:00",
        end: day + "T" + end + ":00+10:00",
        location,
        guests,
        status,
    }));
    const contacts = [
        ["Karen Oduya", "karen.oduya@riverbendstrata.com.au", "0491 570 006", "Strata manager", "acc-11", "Riverbend Strata"],
        ["Luke Sorensen", "luke@riverbendstrata.com.au", "0491 570 110", "Building manager", "acc-11", "Riverbend Strata"],
        ["Thi Nguyen", "thi.nguyen@example.com", "0491 570 156", "Owner", "acc-14", "Nguyen household, Bulimba"],
        ["Dale Pritchard", "dale@ferncliffnursery.com.au", "07 5550 1290", "Wholesale sales", "acc-16", "Ferncliff Nursery"],
        ["Penny Andreou", "p.andreou@woolstorelofts.com.au", null, "Committee chair", "acc-19", "Woolstore Lofts"],
        ["Hamish Gable", "hamish@gablestructural.com.au", "0491 570 157", "Structural engineer", "acc-21", "Gable Structural"],
        ["Renata Castellano", "r.castellano@council.example", "07 5550 1403", "Planning officer", "acc-23", "City Council, Planning"],
        ["Bruce Whitford", "b.whitford@example.com", "0491 570 158", "Owner", "acc-25", "Whitford household, Ashgrove"],
    ].map(([name, email, phone, role, accountId, accountName], i) => ({ id: "ct-" + (701 + i), name, email, phone, role, accountId, accountName }));
    const notes = [
        ["acc-11", "2026-11-06", "Karen wants two drainage options with prices before the owners' meeting on 3 December. Luke says water stands by the bike rack after every storm."],
        ["acc-11", "2026-10-13", "First visit. Levels fall towards the building, needs a grated drain."],
        ["acc-11", "2026-08-27", "Karen called, courtyard floods. Offered a survey."],
        ["acc-14", "2026-11-12", "Thi likes the lilly pilly hedge but no bamboo. Builder finishes the deck in the last week of November."],
        ["acc-14", "2026-10-22", "Second instalment comes when the deck is done."],
        ["acc-14", "2026-09-30", "Accepted the quote, deposit is on its way."],
        ["acc-16", "2026-10-29", "Dale can hold 40 lilly pilly in 200 mm pots until 27 November, 12 percent off above 30."],
        ["acc-16", "2026-05-18", "New price list from July."],
        ["acc-19", "2026-11-10", "Penny asks for more seating and less lawn."],
        ["acc-21", "2026-11-13", "Hamish needs the soil report first."],
        ["acc-25", "2026-11-02", "Turf goes down on the 16th. Handover on the 20th."],
    ].map(([accountId, date, text], i) => ({ id: "nt-" + (9050 - i), accountId, date, text }));
    const invoices = [
        ["2026-1150", "acc-11", "paid", "2026-09-04", "2026-09-18", 990, 990],
        ["2026-1163", "acc-19", "sent", "2026-10-01", "2026-10-15", 1760, 0],
        ["2026-1168", "acc-14", "paid", "2026-10-01", "2026-10-15", 3200, 3200],
        ["2026-1177", "acc-11", "void", "2026-10-16", "2026-10-30", 2475, 0],
        ["2026-1178", "acc-11", "sent", "2026-10-16", "2026-10-30", 2750, 0],
        ["2026-1181", "acc-25", "paid", "2026-10-19", "2026-11-02", 8140, 8140],
        ["2026-1190", "acc-14", "partly_paid", "2026-10-28", "2026-11-11", 1485.5, 500],
        ["2026-1196", "acc-11", "sent", "2026-11-09", "2026-11-23", 1237.5, 0],
        ["2026-1201", "acc-14", "draft", null, null, 3200, 0],
    ].map(([number, accountId, status, issuedOn, dueOn, total, paid]) => ({ id: "inv_" + number.slice(5), number, accountId, status, issuedOn, dueOn, total, paid }));
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    const checkAccount = id => {
        if (!contacts.some(c => c.accountId === id)) throw new Error("No account with id " + id);
    };
    return {
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            return { events: events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to) };
        },
        findContact({ email }) {
            return { contact: contacts.filter(c => c.email === String(email).toLowerCase())[0] || null };
        },
        listNotes({ accountId, limit = 50 }) {
            checkAccount(accountId);
            return { notes: notes.filter(n => n.accountId === accountId).slice(0, limit) };
        },
        listInvoices({ accountId }) {
            checkAccount(accountId);
            return { invoices: invoices.filter(i => i.accountId === accountId) };
        },
    };
}
