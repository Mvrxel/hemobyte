(now) => {
    // number, requester, subject, channel, received, status, clarification asked, clarification received, answered, department, assigned to
    const requests = [
        [436, "Local News Desk, Radio Wendle", "Cost of the New Year fireworks since 2022", "email", "2026-12-16", "open", null, null, null, "Events", null],
        [435, "M. Prentice", "Contract with the parking app provider", "web_form", "2026-12-15", "open", null, null, null, "Parking", "Isla Romero"],
        [434, "Taxpayers' Forum", "Spending on agency staff by department, 2025/26", "email", "2026-12-14", "open", null, null, null, "Human Resources", "Ben Achebe"],
        [433, "J. Lindqvist", "Tree felling on Mill Lane", "web_form", "2026-12-13", "open", null, null, null, "Parks", "Isla Romero"],
        [432, "R. Osei", "Noise complaints about the Riverside venue", "web_form", "2026-12-10", "withdrawn", null, null, null, "Licensing", "Ben Achebe"],
        [431, "Hargrave & Co. Solicitors", "Planning file 24/01877", "letter", "2026-12-09", "awaiting_clarification", "2026-12-11", null, null, "Planning", "Isla Romero"],
        [430, "C. Whitlock", "Number of empty council homes", "email", "2026-12-08", "open", null, null, null, "Housing", "Ben Achebe"],
        [428, "P. Anand", "Pothole claims paid in 2025", "web_form", "2026-12-07", "answered", null, null, "2026-12-15", "Highways", "Ben Achebe"],
        [427, "Student union, Wendle College", "Street lighting faults near the campus", "email", "2026-12-03", "open", null, null, null, "Highways", "Isla Romero"],
        [425, "D. Fairhurst", "Consultants paid more than £50,000", "web_form", "2026-12-02", "open", null, null, null, "Finance", "Ben Achebe"],
        [424, "S. Mbeki", "Fly-tipping fines by ward", "web_form", "2026-12-01", "answered", null, null, "2026-12-14", "Waste", "Isla Romero"],
        [423, "Wendle Cycling Campaign", "Cycle lane counts on the High Street", "email", "2026-11-30", "awaiting_clarification", "2026-12-04", null, null, "Highways", "Isla Romero"],
        [421, "A. Donnelly", "Swimming pool water tests", "web_form", "2026-11-28", "open", null, null, null, "Leisure", "Ben Achebe"],
        [420, "Kestrel Research Ltd", "End dates of current software contracts", "email", "2026-11-27", "open", null, null, null, "IT", "Isla Romero"],
        [418, "L. Hartigan", "Emails about the closure of Dene Road library", "letter", "2026-11-25", "withdrawn", "2026-11-27", null, null, "Culture", "Ben Achebe"],
        [417, "T. Yardley", "Business rates relief, list of companies", "web_form", "2026-11-24", "open", null, null, null, "Finance", "Isla Romero"],
        [415, "N. Chaudhry", "School admission appeals 2026", "web_form", "2026-11-20", "open", null, null, null, "Education", "Ben Achebe"],
        [414, "Wendle Gazette", "Mayor's travel expenses", "email", "2026-11-19", "answered", null, null, "2026-12-09", "Mayor's Office", "Isla Romero"],
        [412, "F. Beaumont", "Allotment waiting list by site", "web_form", "2026-11-18", "open", "2026-11-23", "2026-12-10", null, "Parks", "Ben Achebe"],
        [409, "G. Iwu", "Food hygiene reports, Market Square", "email", "2026-11-12", "answered", null, null, "2026-12-08", "Environmental Health", "Isla Romero"],
        [406, "Open Data Group", "Vehicle fleet, fuel type and age", "email", "2026-11-09", "answered", "2026-11-12", "2026-11-16", "2026-12-11", "Transport", "Ben Achebe"],
        [401, "H. Stavros", "Correspondence with the owner of the Corn Exchange", "letter", "2026-10-30", "open", "2026-11-05", "2026-12-01", null, "Planning", "Isla Romero"],
        [398, "B. Quigley", "Council tax debt sent to bailiffs", "web_form", "2026-10-26", "answered", null, null, "2026-11-20", "Finance", "Ben Achebe"],
        [395, "V. Marsh", "Air quality readings, Station Road", "web_form", "2026-10-21", "answered", null, null, "2026-11-13", "Environmental Health", "Isla Romero"],
        [390, "K. Delacroix", "Cost of the new council website", "email", "2026-10-14", "answered", null, null, "2026-11-10", "IT", "Ben Achebe"],
        [386, "O. Pemberton", "Temporary accommodation, number of families", "letter", "2026-10-07", "answered", "2026-10-09", "2026-10-15", "2026-11-11", "Housing", "Isla Romero"],
    ].map(r => ({
        reference: "FOI-2026-0" + r[0], requester: r[1], subject: r[2], channel: r[3], receivedOn: r[4], status: r[5],
        clarificationAskedOn: r[6], clarificationReceivedOn: r[7], answeredOn: r[8], department: r[9], assignedTo: r[10],
    }));
    const holidays = {
        2025: [["2025-01-01", "New Year's Day"], ["2025-04-18", "Good Friday"], ["2025-04-21", "Easter Monday"], ["2025-05-05", "Early May bank holiday"], ["2025-05-26", "Spring bank holiday"], ["2025-08-25", "Summer bank holiday"], ["2025-12-25", "Christmas Day"], ["2025-12-26", "Boxing Day"]],
        2026: [["2026-01-01", "New Year's Day"], ["2026-04-03", "Good Friday"], ["2026-04-06", "Easter Monday"], ["2026-05-04", "Early May bank holiday"], ["2026-05-25", "Spring bank holiday"], ["2026-08-31", "Summer bank holiday"], ["2026-12-25", "Christmas Day"], ["2026-12-28", "Boxing Day (substitute day)"]],
        2027: [["2027-01-01", "New Year's Day"], ["2027-03-26", "Good Friday"], ["2027-03-29", "Easter Monday"], ["2027-05-03", "Early May bank holiday"], ["2027-05-31", "Spring bank holiday"], ["2027-08-30", "Summer bank holiday"], ["2027-12-27", "Christmas Day (substitute day)"], ["2027-12-28", "Boxing Day (substitute day)"]],
    };
    return {
        listRequests({ status, page = 1 } = {}) {
            const found = requests.filter(r => !status || r.status === status);
            return { requests: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        listBankHolidays({ year }) {
            if (!holidays[year]) throw new Error("No bank holidays available for " + year);
            return { holidays: holidays[year].map(h => ({ date: h[0], name: h[1] })) };
        },
    };
}
