(now) => {
    const member = (number, firstName, lastName, plot, email, mobile) => ({
        id: "mbr_" + (number < 10 ? "0" : "") + number,
        firstName: firstName,
        lastName: lastName,
        plot: plot,
        email: email,
        mobile: mobile,
    });
    const members = [
        member(16, "Stanley", "Abbott", 22, null, null),
        member(2, "Derek", "Bairstow", 4, "derek.bairstow@example.com", "07700 900112"),
        member(9, "Farida", "Begum", 15, "farida.begum@example.org", "07700 900145"),
        member(7, "Colm", "Brennan", 14, "colm.brennan@example.com", null),
        member(17, "Ivy", "Carter", null, "ivy.carter@example.net", "07700 900178"),
        member(3, "Joyce", "Dunmore", 6, "joyce.dunmore@example.net", null),
        member(12, "Hannah", "Eccles", 17, "hannah.eccles@example.com", "07700 900163"),
        member(1, "Pat", "Forsyth", 1, "pat.forsyth@example.org", "07700 900101"),
        member(14, "Walter", "Grimes", 19, null, "07700 900187"),
        member(5, "Nina", "Kowalczyk", 9, "nina.k@example.com", "07700 900129"),
        member(11, "Theo", "Lambert", 16, "theo.lambert@example.net", "07700 900156"),
        member(6, "Rosa", "Mendes", 11, "rosa.mendes@example.org", null),
        member(10, "Edna", "Pickles", 18, null, "07700 900150"),
        member(8, "Samir", "Qureshi", 12, "samir.qureshi@example.com", "07700 900138"),
        member(13, "Linda", "Rowe", 20, "linda.rowe@example.net", null),
        member(4, "Gordon", "Tait", 7, "gordon.tait@example.org", "07700 900120"),
        member(15, "Aoife", "Walsh", 21, "aoife.walsh@example.com", "07700 900191"),
    ];

    const rows = [
        ["Order the seed potatoes", "todo", "2026-03-20", [3], "2026-02-21"],
        ["Clean out the water tank", "done", "2026-03-14", [4], "2026-02-21"],
        ["Repair the compost bay", "doing", "2026-03-28", [2, 5], "2026-02-21"],
        ["Renew the insurance", "done", "2026-03-31", [1], "2026-02-21"],
        ["Turn the big compost heap", "todo", "2026-04-04", [5], "2026-02-21"],
        ["Sharpen the shears and loppers", "todo", "2026-03-31", [14], "2026-02-21"],
        ["Get a quote for a new gate", "dropped", "2026-03-27", [8], "2026-02-21"],
        ["Mend the fence by plot 3", "done", "2026-03-21", [2, 11], "2026-02-28"],
        ["Paint the noticeboard", "todo", "2026-04-01", [14], "2026-02-28"],
        ["Collect wood chips from the tree surgeon", "done", "2026-04-02", [7], "2026-02-28"],
        ["Fix the lock on the tool shed", "todo", "2026-04-06", [9], "2026-02-28"],
        ["Find a new home for the old bench", "todo", "2026-04-03", [10], "2026-02-28"],
        ["Clear the brambles behind plot 14", "doing", "2026-04-05", [7, 12], "2026-03-07"],
        ["Service the strimmer", "done", "2026-04-04", [11], "2026-03-07"],
        ["Update the waiting list", "done", "2026-03-31", [6], "2026-03-07"],
        ["Sweep the greenhouse floor", "todo", "2026-04-08", [], "2026-03-07"],
        ["Think about a pond", "todo", null, [15], "2026-03-07"],
        ["Check the greenhouse glass for cracks", "todo", "2026-04-10", [16], "2026-03-07"],
        ["Hang up the bird boxes", "done", "2026-03-29", [13], "2026-03-14"],
        ["Mow the main path", "todo", "2026-04-11", [11], "2026-03-14"],
        ["Label the water butts", "todo", "2026-04-12", [3], "2026-03-14"],
        ["Take the scrap metal to the tip", "dropped", "2026-04-05", [4], "2026-03-14"],
        ["Collect the plant pots from the primary school", "todo", "2026-04-13", [8], "2026-03-21"],
        ["Water the seedlings in the polytunnel", "doing", "2026-04-14", [1], "2026-03-21"],
        ["Put up the bean poles", "todo", "2026-04-25", [6, 13], "2026-03-21"],
        ["Borrow two gazebos for the open day", "todo", "2026-04-30", [15], "2026-03-28"],
        ["Print posters for the open day", "doing", "2026-04-20", [17], "2026-03-28"],
        ["Ask the baker about bread for the open day", "todo", "2026-04-24", [9], "2026-03-28"],
        ["Cut back the hedge at the car park", "done", "2026-04-11", [4, 8], "2026-03-28"],
        ["Write the plant labels for the sale table", "todo", "2026-04-28", [3, 17], "2026-03-28"],
        ["Test the new hosepipe", "done", null, [1], "2026-04-04"],
        ["Sort the seed swap box", "todo", null, [], "2026-04-04"],
        ["Bake cakes for the open day", "todo", "2026-05-02", [5, 6, 12, 13], "2026-04-04"],
        ["Mark out the parking for the open day", "todo", "2026-05-01", [2], "2026-04-11"],
    ];
    const tasks = rows.map((row, index) => ({
        id: "job_" + (301 + index),
        title: row[0],
        status: row[1],
        dueOn: row[2],
        memberIds: row[3].map(n => "mbr_" + (n < 10 ? "0" : "") + n),
        createdOn: row[4],
    }));

    let mailCalls = 0;
    let sent = 0;
    return {
        listTasks({ status, page = 1 }) {
            const found = tasks.filter(t => !status || t.status === status);
            return { tasks: found.slice((page - 1) * 20, page * 20), page: page, totalPages: Math.max(1, Math.ceil(found.length / 20)) };
        },
        listMembers() {
            return members;
        },
        sendEmail({ to, subject, body }) {
            if (!members.some(m => m.email === to)) throw new Error("Unknown recipient: " + to);
            if (!subject || !body) throw new Error("Subject and body must not be empty");
            mailCalls++;
            if (mailCalls === 2 || mailCalls === 7) throw new Error("Mail service busy, message not sent");
            sent++;
            return { messageId: "msg_" + (7000 + sent) };
        },
        sendTextMessage({ to, text }) {
            if (!members.some(m => m.mobile === to)) throw new Error("Unknown recipient: " + to);
            if (!text) throw new Error("Text must not be empty");
            if (text.length > 480) throw new Error("Text is longer than 480 characters");
            sent++;
            return { messageId: "msg_" + (7000 + sent) };
        },
    };
}
