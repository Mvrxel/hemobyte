(now) => {
    const bookings = [];
    const add = (day, from, to, title, bookedBy, room, status) => bookings.push({
        id: "", room: room || "main_hall", title: title, bookedBy: bookedBy, start: day + "T" + from, end: day + "T" + to, status: status || "confirmed",
    });

    // Weekly groups
    ["09-07", "09-14", "09-21", "09-28", "10-05", "10-12", "10-19", "11-02", "11-09", "11-16", "11-23", "11-30", "12-07"]
        .forEach(d => add("2026-" + d, "18:30", "20:00", "Yoga with Bridget", "Bridget Lowe"));
    ["09-08", "09-15", "09-22", "09-29", "10-06", "10-13", "10-20", "11-03", "11-10", "11-17", "11-24", "12-01", "12-08"]
        .forEach(d => add("2026-" + d, "09:30", "11:30", "Toddler group", "Sam Pickering"));
    ["09-10", "09-17", "10-01", "10-08", "10-15", "10-22", "11-05", "11-19", "11-26", "12-10"]
        .forEach(d => add("2026-" + d, "14:00", "16:30", "Thursday tea", "Friends of St Aidan's"));
    ["09-15", "10-20", "11-17"].forEach(d => add("2026-" + d, "19:00", "20:30", "Flower rota meeting", "Joan Tarrant", "committee_room"));

    // Single bookings
    add("2026-09-12", "13:00", "18:00", "Ivy's 5th birthday", "Rachel Munro");
    add("2026-09-22", "17:30", "20:30", "Harvest supper, laying tables", "Father Declan");
    add("2026-09-23", "18:00", "22:00", "Harvest supper", "Father Declan");
    add("2026-09-29", "19:00", "21:00", "Garden club talk", "Moira Ellis", "main_hall", "cancelled");
    add("2026-10-03", "10:00", "15:00", "Jumble sale", "Scouts, 2nd Alderley");
    add("2026-10-13", "16:00", "19:00", "Blood donors", "NHS Blood and Transplant");
    add("2026-10-17", "19:00", "23:00", "Ruby wedding", "Family Hargreaves");
    add("2026-10-27", "10:00", "16:00", "Half-term craft day", "Sam Pickering");
    add("2026-10-31", "17:00", "20:00", "Light party", "Father Declan");
    add("2026-11-10", "19:00", "21:00", "Parish council, open meeting", "Alderley Parish Council");
    add("2026-11-12", "18:30", "22:30", "Quiz night", "Scouts, 2nd Alderley");
    add("2026-11-21", "09:00", "14:00", "Christmas craft fair", "Friends of St Aidan's");
    add("2026-11-24", "18:00", "20:00", "First aid course", "Alderley First Responders", "main_hall", "cancelled");
    add("2026-12-01", "20:30", "22:00", "Bell ringers' annual meeting", "Graham Stott");
    add("2026-12-03", "10:00", "12:30", "Christmas card packing", "Joan Tarrant");
    add("2026-12-05", "14:00", "17:00", "Santa's visit", "Sam Pickering");
    add("2026-12-12", "15:00", "22:00", "Choir concert", "Alderley Community Choir");
    add("2026-12-15", "18:00", "21:30", "Nativity rehearsal", "Father Declan");

    bookings.sort((a, b) => a.start + a.room < b.start + b.room ? -1 : a.start + a.room > b.start + b.room ? 1 : 0);
    bookings.forEach((b, i) => { b.id = "bk-" + (3300 + i); });

    const holidays = {
        "2025/26": [
            { name: "Autumn half-term", firstDay: "2025-10-27", lastDay: "2025-10-31" },
            { name: "Christmas holidays", firstDay: "2025-12-22", lastDay: "2026-01-02" },
            { name: "Spring half-term", firstDay: "2026-02-16", lastDay: "2026-02-20" },
            { name: "Easter holidays", firstDay: "2026-03-30", lastDay: "2026-04-10" },
            { name: "Summer half-term", firstDay: "2026-05-25", lastDay: "2026-05-29" },
            { name: "Summer holidays", firstDay: "2026-07-22", lastDay: "2026-08-31" },
        ],
        "2026/27": [
            { name: "Staff training day", firstDay: "2026-09-01", lastDay: "2026-09-01" },
            { name: "Autumn half-term", firstDay: "2026-10-26", lastDay: "2026-10-30" },
            { name: "Staff training day", firstDay: "2026-11-27", lastDay: "2026-11-27" },
            { name: "Christmas holidays", firstDay: "2026-12-21", lastDay: "2027-01-01" },
            { name: "Spring half-term", firstDay: "2027-02-15", lastDay: "2027-02-19" },
            { name: "Easter holidays", firstDay: "2027-03-29", lastDay: "2027-04-09" },
            { name: "Summer half-term", firstDay: "2027-05-31", lastDay: "2027-06-04" },
            { name: "Summer holidays", firstDay: "2027-07-23", lastDay: "2027-08-31" },
        ],
    };

    return {
        getHallCalendar({ month, room }) {
            if (typeof month !== "string" || month.length !== 7) throw new Error("The month must look like 2026-09");
            return { bookings: bookings.filter(b => b.start.slice(0, 7) === month && (!room || b.room === room)) };
        },
        getSchoolHolidays({ schoolYear }) {
            if (!Object.prototype.hasOwnProperty.call(holidays, schoolYear)) throw new Error("No dates for school year " + schoolYear);
            return { holidays: holidays[schoolYear] };
        },
    };
}
