(now) => {
    const directorates = [
        { id: "DIR-1", name: "Finance and Procurement", directorName: "Helen Marsden" },
        { id: "DIR-2", name: "Human Resources", directorName: "Joseph Adeleke" },
        { id: "DIR-3", name: "Planning and Building", directorName: "Catherine Rowe" },
        { id: "DIR-4", name: "Social Services", directorName: "Michael Tran" },
        { id: "DIR-5", name: "Legal Affairs", directorName: "Susan Whitfield" },
        { id: "DIR-6", name: "Schools and Culture", directorName: "David Lomax" },
    ];
    const sizes = [16, 9, 14, 12, 8, 13];
    const jobTitles = [
        ["Accountant", "Buyer", "Budget Officer", "Grants Officer"],
        ["HR Adviser", "Payroll Officer", "Recruiter"],
        ["Planning Officer", "Building Inspector", "Surveyor", "Administrator"],
        ["Social Worker", "Case Manager", "Benefits Officer"],
        ["Solicitor", "Legal Assistant"],
        ["School Liaison Officer", "Museum Curator", "Administrator", "Events Officer"],
    ];
    const firstNames = ["Alan", "Bridget", "Carlos", "Deborah", "Edwin", "Farah", "Gavin", "Heather", "Ismail", "Janet", "Keith", "Lorna", "Malik", "Naomi", "Oscar", "Paula", "Quentin", "Rachel", "Stuart", "Tamsin", "Umar", "Valerie", "Warren", "Yvonne"];
    const lastNames = ["Abbott", "Bishop", "Carver", "Dunne", "Ellwood", "Foster", "Gill", "Hobbs", "Iqbal", "Jarvis", "Kemp", "Lowe", "Mistry", "Norton", "Oakley", "Parry", "Ridley"];
    const courses = [
        { id: "CRS-101", title: "Data Protection", mandatory: true, validForMonths: 24, format: "online" },
        { id: "CRS-102", title: "Fire Safety", mandatory: true, validForMonths: 12, format: "classroom" },
        { id: "CRS-103", title: "Preventing Corruption", mandatory: true, validForMonths: 24, format: "online" },
        { id: "CRS-210", title: "Spreadsheets for Beginners", mandatory: false, validForMonths: null, format: "online" },
        { id: "CRS-230", title: "First Aid at Work", mandatory: false, validForMonths: 24, format: "classroom" },
    ];
    const onLeave = [6, 34, 47, 66];
    const recentStart = { 12: "2026-11-02", 30: "2026-09-01", 41: "2026-10-26", 55: "2026-08-17" };
    // What is missing, by position of the person in the staff list and by course.
    const gaps = {
        "3 CRS-102": "expired", "6 CRS-101": "expired", "6 CRS-102": "expired",
        "20 CRS-103": "never",
        "26 CRS-102": "expired", "28 CRS-101": "expired", "30 CRS-103": "never", "33 CRS-102": "failed", "37 CRS-102": "expired",
        "34 CRS-102": "expired",
        "40 CRS-102": "expired", "44 CRS-101": "expired", "44 CRS-103": "expired", "46 CRS-102": "failed", "50 CRS-103": "expired",
        "47 CRS-101": "expired", "47 CRS-103": "expired",
        "61 CRS-102": "expired", "64 CRS-101": "failed",
        "66 CRS-102": "expired",
    };
    const two = n => (n < 10 ? "0" : "") + n;
    const staff = [];
    const attempts = [];
    const attempt = (staffId, courseId, takenOn, result) => attempts.push({ staffId, courseId, takenOn, result });
    for (let d = 0; d < sizes.length; d++) {
        for (let k = 0; k < sizes[d]; k++) {
            const i = staff.length;
            const id = "ST-" + (3100 + i * 4);
            staff.push({
                id,
                fullName: firstNames[(i * 7) % 24] + " " + lastNames[(i * 5) % 17],
                directorateId: directorates[d].id,
                jobTitle: jobTitles[d][k % jobTitles[d].length],
                startedOn: recentStart[i] || 2006 + (i * 11) % 16 + "-" + two(1 + (i * 5) % 12) + "-01",
                status: onLeave.indexOf(i) >= 0 ? "long_term_leave" : "working",
            });
            if (recentStart[i] > "2026-10-01") continue;
            for (let c = 0; c < 3; c++) {
                const course = courses[c];
                const gap = gaps[i + " " + course.id];
                const day = two(1 + (i * 3 + c * 8) % 28);
                if (gap === "never") continue;
                if (recentStart[i]) {
                    attempt(id, course.id, "2026-10-" + day, "passed");
                    continue;
                }
                const yearly = course.validForMonths === 12;
                const month = (i * 5 + c * 3) % 10;
                if (gap) {
                    attempt(id, course.id, (yearly ? "2025-" : "2024-") + two(1 + month) + "-" + day, "passed");
                    if (gap === "failed") attempt(id, course.id, "2026-10-" + day, "failed");
                    continue;
                }
                if (i % 3 !== 1) attempt(id, course.id, (yearly ? "2025-" : i % 2 ? "2023-" : "2024-") + two(1 + (month + 2) % 10) + "-" + day, "passed");
                if (i % 13 === 5) attempt(id, course.id, "2026-01-" + day, "failed");
                attempt(id, course.id, (yearly || i % 2 === 0 ? "2026-" : "2025-") + two(2 + month % 9) + "-" + day, "passed");
            }
            if (i % 8 === 2) attempt(id, "CRS-210", "2024-05-" + two(3 + i % 20), "passed");
            if (i % 9 === 4) attempt(id, "CRS-230", "2025-06-" + two(2 + i % 20), "passed");
        }
    }
    const former = ["ST-2874", "ST-2951", "ST-3022", "ST-3047"];
    for (let i = 0; i < former.length; i++) {
        attempt(former[i], "CRS-101", "2025-03-1" + i, "passed");
        attempt(former[i], "CRS-102", "2025-09-1" + i, "passed");
    }
    attempts.sort((a, b) => a.takenOn < b.takenOn ? -1 : a.takenOn > b.takenOn ? 1 : 0);
    for (let i = 0; i < attempts.length; i++) attempts[i] = { id: "ATT-" + (60010 + i), ...attempts[i] };
    return {
        listDirectorates() {
            return { directorates };
        },
        listStaff({ directorateId, page = 1 }) {
            if (directorateId && !directorates.some(d => d.id === directorateId)) throw new Error("Directorate not found: " + directorateId);
            const found = staff.filter(s => !directorateId || s.directorateId === directorateId);
            return { staff: found.slice((page - 1) * 40, page * 40), nextPage: page * 40 < found.length ? page + 1 : null };
        },
        listCourses() {
            return { courses };
        },
        listCourseAttempts({ courseId, staffId, page = 1 }) {
            if (courseId && !courses.some(c => c.id === courseId)) throw new Error("Course not found: " + courseId);
            const found = attempts.filter(a => (!courseId || a.courseId === courseId) && (!staffId || a.staffId === staffId));
            return { attempts: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null };
        },
    };
}
