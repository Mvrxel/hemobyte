(now) => {
    const contacts = {
        macleod: { id: "con-01", name: "Shauna MacLeod", relation: "parent", mobile: "+19025550111", homePhone: null, email: "shauna.macleod@example.ca" },
        comeau: { id: "con-02", name: "Pierre Comeau", relation: "parent", mobile: "+19025550118", homePhone: "902-555-0119", email: "pcomeau@example.ca" },
        whynot: { id: "con-03", name: "Denise Whynot", relation: "parent", mobile: null, homePhone: "902-555-0164", email: "d.whynot@example.ca" },
        malhotra: { id: "con-04", name: "Raj Malhotra", relation: "parent", mobile: "+19025550123", homePhone: null, email: "raj.malhotra@example.ca" },
        surette: { id: "con-05", name: "Colleen Surette", relation: "parent", mobile: "+19025550130", homePhone: null, email: null },
        himmelman: { id: "con-06", name: "George Himmelman", relation: "self", mobile: null, homePhone: "902-555-0187", email: null },
        haddad: { id: "con-07", name: "Fatima Haddad", relation: "parent", mobile: "+19025550135", homePhone: null, email: "fatima.haddad@example.ca" },
        boudreau: { id: "con-08", name: "Kate Boudreau", relation: "self", mobile: "+19025550142", homePhone: null, email: "kateb@example.ca" },
        zinck: { id: "con-09", name: "Tom Zinck", relation: "parent", mobile: "+19025550146", homePhone: null, email: "tzinck@example.ca" },
        tran: { id: "con-10", name: "Linh Tran", relation: "parent", mobile: "+19025550151", homePhone: null, email: "linh.tran@example.ca" },
        oickle: { id: "con-11", name: "Janet Oickle", relation: "grandparent", mobile: "+19025550158", homePhone: "902-555-0159", email: null },
        paul: { id: "con-12", name: "Wes Paul", relation: "parent", mobile: "+19025550160", homePhone: null, email: "wes.paul@example.ca" },
        fougere: { id: "con-13", name: "Angela Fougere", relation: "parent", mobile: "+19025550172", homePhone: null, email: "afougere@example.ca" },
        cameron: { id: "con-14", name: "Hugh Cameron", relation: "self", mobile: "+19025550179", homePhone: "902-555-0180", email: "hugh.cameron@example.ca" },
    };
    const students = [
        ["stu-201", "Ava MacLeod", "2022-09", "macleod"],
        ["stu-202", "Noah MacLeod", "2024-09", "macleod"],
        ["stu-203", "Élise Comeau", "2023-01", "comeau"],
        ["stu-204", "Tyler Whynot", "2025-09", "whynot"],
        ["stu-205", "Anika Malhotra", "2021-09", "malhotra"],
        ["stu-206", "Grace Surette", "2020-09", "surette"],
        ["stu-207", "George Himmelman", "2024-03", "himmelman"],
        ["stu-208", "Yusuf Haddad", "2023-09", "haddad"],
        ["stu-209", "Layla Haddad", "2025-01", "haddad"],
        ["stu-210", "Kate Boudreau", "2025-10", "boudreau"],
        ["stu-211", "Ben Zinck", "2024-09", "zinck"],
        ["stu-212", "Minh Tran", "2022-01", "tran"],
        ["stu-213", "Cole Oickle", "2025-09", "oickle"],
        ["stu-214", "Rosie Paul", "2023-09", "paul"],
        ["stu-215", "Sam Fougere", "2026-09", "fougere"],
        ["stu-216", "Hugh Cameron", "2019-09", "cameron"],
    ].map(([id, name, since, contact]) => ({ id, name, since, contact: contacts[contact] }));

    // The weekly timetable: day of the week (0 = Tuesday), start, end, student, subject, place
    const timetable = [
        [0, "15:30", "16:10", "stu-201", "Cello", "studio"],
        [0, "16:15", "16:55", "stu-202", "Piano", "studio"],
        [0, "17:00", "17:40", "stu-206", "Piano", "studio"],
        [0, "17:45", "18:25", "stu-204", "Piano", "studio"],
        [0, "18:30", "19:15", "stu-207", "Piano", "studio"],
        [1, "15:30", "16:10", "stu-203", "Cello", "studio"],
        [1, "16:15", "16:55", "stu-205", "Piano", "studio"],
        [1, "17:00", "17:40", "stu-212", "Piano", "studio"],
        [1, "18:00", "18:45", "stu-210", "Cello", "online"],
        [2, "15:30", "16:10", "stu-208", "Piano", "studio"],
        [2, "16:15", "16:55", "stu-209", "Piano", "studio"],
        [2, "17:00", "17:40", "stu-213", "Cello", "studio"],
        [2, "17:45", "18:25", "stu-211", "Piano", "studio"],
        [2, "18:30", "19:15", "stu-216", "Cello", "studio"],
        [3, "15:30", "16:10", "stu-206", "Theory", "online"],
        [3, "16:15", "16:55", "stu-214", "Piano", "studio"],
        [3, "17:00", "17:40", "stu-215", "Piano", "studio"],
        [4, "09:30", "10:30", "stu-205", "Trio rehearsal", "studio"],
        [4, "09:30", "10:30", "stu-201", "Trio rehearsal", "studio"],
        [4, "10:45", "11:25", "stu-212", "Theory", "studio"],
    ];
    const weeks = [
        ["2027-01-26", "2027-01-27", "2027-01-28", "2027-01-29", "2027-01-30"],
        ["2027-02-02", "2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06"],
        ["2027-02-09", "2027-02-10", "2027-02-11", "2027-02-12", "2027-02-13"],
    ];
    const lessons = [];
    weeks.forEach((days, w) => {
        timetable.forEach(([d, start, end, studentId, subject, place], i) => {
            let status = w === 0 ? "completed" : "booked";
            if (w === 1 && studentId === "stu-211") status = "cancelled";
            if (w === 0 && studentId === "stu-215") status = "cancelled";
            lessons.push({
                id: "les-" + (5000 + w * 100 + i),
                studentId,
                studentName: students.filter(s => s.id === studentId)[0].name,
                subject,
                start: days[d] + "T" + start + ":00-04:00",
                end: days[d] + "T" + end + ":00-04:00",
                place,
                status,
                price: subject === "Trio rehearsal" ? 20 : 38,
            });
        });
    });
    const copy = l => ({ id: l.id, studentId: l.studentId, studentName: l.studentName, subject: l.subject, start: l.start, end: l.end, place: l.place, status: l.status, price: l.price });
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    const sent = [];
    let cancelCalls = 0;
    let textCalls = 0;
    return {
        listLessons({ from, to, page = 1 }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            const found = lessons.filter(l => l.start.slice(0, 10) >= from && l.start.slice(0, 10) <= to);
            return { lessons: found.slice((page - 1) * 10, page * 10).map(copy), page, pageCount: Math.ceil(found.length / 10) };
        },
        getStudent({ studentId }) {
            const student = students.filter(s => s.id === studentId)[0];
            if (!student) throw new Error("No student with id " + studentId);
            return { student };
        },
        cancelLesson({ lessonId, reason }) {
            const lesson = lessons.filter(l => l.id === lessonId)[0];
            if (!lesson) throw new Error("No lesson with id " + lessonId);
            if (["teacher_ill", "student_request", "holiday", "other"].indexOf(reason) < 0) throw new Error("Unknown reason " + reason);
            cancelCalls += 1;
            if (cancelCalls === 6 || cancelCalls === 15) throw new Error("Service busy, please try again");
            if (lesson.status !== "booked") throw new Error("Lesson " + lessonId + " is " + lesson.status + " and cannot be cancelled");
            lesson.status = "cancelled";
            return { lesson: copy(lesson) };
        },
        sendText({ to, text }) {
            if (typeof to !== "string" || !/^\+1\d{10}$/.test(to)) throw new Error("Not a valid mobile number: " + to);
            if (typeof text !== "string" || text.trim() === "") throw new Error("The message is empty");
            if (text.length > 480) throw new Error("The message is longer than 480 characters");
            textCalls += 1;
            if (textCalls === 4 || textCalls === 9) throw new Error("Service busy, please try again");
            sent.push({ to, text });
            return { messageId: "sms-" + (88100 + sent.length) };
        },
    };
}
