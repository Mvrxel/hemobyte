(now) => {
    const people = [
        ["Regula Ammann", "regula.ammann", "Payroll Manager", "Zurich", "Europe/Zurich", "available"],
        ["Mei Ling Tan", "meiling.tan", "HR Business Partner", "Singapore", "Asia/Singapore", "offline"],
        ["Tan Wei Jie", "weijie.tan", "Warehouse Planner", "Singapore", "Asia/Singapore", "offline"],
        ["André Tremblay", "andre.tremblay", "HR Coordinator", "Montreal", "America/Toronto", "available"],
        ["Andrea Trevisan", "andrea.trevisan", "Sales Lead Italy", "Milan", "Europe/Rome", "busy"],
        ["Katarzyna Zielińska", "katarzyna.zielinska", "HR Specialist", "Wroclaw", "Europe/Warsaw", "busy"],
        ["Katarzyna Nowak", "katarzyna.nowak", "Accountant", "Wroclaw", "Europe/Warsaw", "available"],
        ["Rohan Mehta", "rohan.mehta", "Payroll Analyst", "Pune", "Asia/Kolkata", "away"],
        ["Rohini Mehra", "rohini.mehra", "Test Engineer", "Pune", "Asia/Kolkata", "offline"],
        ["Lucas Ferreira", "lucas.ferreira", "HR Coordinator", "Sao Paulo", "America/Sao_Paulo", "available"],
        ["Hannah Osei", "hannah.osei", "Compensation Lead", "London", "Europe/London", "busy"],
        ["Beat Zürcher", "beat.zuercher", null, "Zurich", "Europe/Zurich", "away"],
    ].map(([displayName, local, jobTitle, office, timeZone, presence], i) => ({
        id: "usr_" + (5102 + i * 37), displayName, email: local + "@helvaro.example", jobTitle, office, timeZone, presence,
    }));
    const accents = { "é": "e", "è": "e", "ń": "n", "ü": "u", "ã": "a", "ö": "o", "ä": "a", "ł": "l", "ś": "s", "ó": "o" };
    const plain = text => text.toLowerCase().split("").map(c => accents[c] || c).join("");
    let count = 0;

    return {
        getMyProfile() {
            return people[0];
        },
        findPeople({ name }) {
            const words = plain(name).split(/\s+/).filter(w => w);
            return people.filter(p => words.length > 0 && words.every(w => plain(p.displayName).indexOf(w) >= 0)).slice(0, 10);
        },
        scheduleMessage({ recipientId, text, sendAt }) {
            if (!people.some(p => p.id === recipientId)) throw new Error("Unknown recipient: " + recipientId);
            if (!text) throw new Error("The text is empty");
            if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?Z$/.test(sendAt)) throw new Error("sendAt must be a UTC time such as 2026-12-24T07:30:00Z");
            if (sendAt <= "2026-12-10T13:20:00Z") throw new Error("sendAt must lie in the future");
            count++;
            return { scheduledMessageId: "sch_" + (700 + count), recipientId, sendAt };
        },
    };
}
