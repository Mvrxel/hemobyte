(now) => {
    const baker = [
        ["Colleen", "Marsh", "colleen.marsh@mail.example", "802-555-0101", "rejected", "2026-05-11", "website"],
        ["Peter", "Aldous", "paldous@post.example", "802-555-0104", "new", "2026-05-11", "job board"],
        ["Grace", "Whitcomb", "grace.whitcomb@mail.example", "802-555-0106", "new", "2026-05-11", "website"],
        ["Ibrahim", "Conteh", "ibrahim.conteh@mail.example", null, "interviewed", "2026-05-12", "website"],
        ["Shelby", "Roy", "shelbyroy@post.example", "802-555-0110", "new", "2026-05-12", "job board"],
        ["Lucas", "Ferreira", "lucas.ferreira@mail.example", "802-555-0113", "withdrawn", "2026-05-12", "website"],
        ["Mei", "Huang", "mei.huang@mail.example", "802-555-0115", "shortlisted", "2026-05-13", "website"],
        ["Tomasz", "Zielony", "tomasz.zielony@post.example", "802-555-0118", "hired", "2026-05-13", "referral"],
        ["Danielle", "Boucher", "dboucher@mail.example", "802-555-0120", "new", "2026-05-13", "website"],
        ["Rory", "McGann", "rory.mcgann@post.example", null, "new", "2026-05-14", "job board"],
        ["Devin", "Lajoie", "devin.lajoie@mail.example", "802-555-0124", "new", "2026-05-14", "job board"],
        ["Arlene", "Fitch", null, "802-555-0129", "interviewed", "2026-05-14", "walk-in"],
        ["Samira", "Nassar", "samira.nassar@mail.example", "802-555-0131", "shortlisted", "2026-05-15", "website"],
        ["Kyle", "Thibault", "kyle.thibault@post.example", "802-555-0133", "rejected", "2026-05-15", "job board"],
        ["Bethany", "Orr", "bethany.orr@mail.example", "802-555-0134", "new", "2026-05-15", "website"],
        ["Grace", "Whitcomb", "grace.whitcomb@mail.example", "802-555-0106", "shortlisted", "2026-05-16", "referral"],
        ["Nolan", "Pike", "nolanpike@post.example", "802-555-0137", "new", "2026-05-16", "job board"],
        ["Yusuf", "Demir", "yusuf.demir@mail.example", "802-555-0139", "interviewed", "2026-05-16", "website"],
        ["Carla", "Venturi", "carla.venturi@mail.example", "802-555-0141", "new", "2026-05-17", "website"],
        ["Megan", "Stowe", "megan.stowe@post.example", null, "new", "2026-05-17", "job board"],
        ["Hal", "Jorgensen", "hal.jorgensen@mail.example", "802-555-0144", "withdrawn", "2026-05-18", "walk-in"],
        ["Priya", "Raman", "priya.raman@mail.example", "802-555-0146", "shortlisted", "2026-05-18", "website"],
        ["Ezra", "Blum", "ezrablum@post.example", "802-555-0148", "new", "2026-05-18", "job board"],
        ["Joey", "Santoro", null, "802-555-0151", "new", "2026-05-19", "walk-in"],
        ["Tanya", "Kowalczyk", "tanya.kowalczyk@mail.example", "802-555-0153", "new", "2026-05-19", "website"],
        ["Devin", "Lajoie", "devin.lajoie@mail.example", "802-555-0124", "new", "2026-05-20", "website"],
        ["Oscar", "Lund", "oscar.lund@mail.example", "802-555-0155", "new", "2026-05-20", "website"],
        ["Faith", "Adkins", "faith.adkins@post.example", "802-555-0157", "rejected", "2026-05-20", "job board"],
        ["Martin", "Desrosiers", "m.desrosiers@mail.example", "802-555-0159", "interviewed", "2026-05-21", "referral"],
        ["Lena", "Hoffmann", "lena.hoffmann@mail.example", "802-555-0160", "new", "2026-05-21", "website"],
        ["Curtis", "Boyd", null, null, "rejected", "2026-05-22", "walk-in"],
        ["Aaliyah", "Greene", "aaliyah.greene@post.example", "802-555-0163", "new", "2026-05-22", "job board"],
        ["Simon", "Pratt", "simon.pratt@mail.example", "802-555-0165", "new", "2026-05-23", "website"],
        ["Noor", "Haidari", "noor.haidari@mail.example", null, "shortlisted", "2026-05-24", "website"],
        ["Brandon", "Kells", "brandonkells@post.example", "802-555-0168", "new", "2026-05-24", "job board"],
        ["Ivy", "Castleton", "ivy.castleton@mail.example", "802-555-0170", "new", "2026-05-26", "website"],
        ["Douglas", "Wren", "douglas.wren@mail.example", "802-555-0172", "new", "2026-05-27", "website"],
        ["Rachel", "Obi", "rachel.obi@post.example", "802-555-0174", "withdrawn", "2026-05-28", "job board"],
        ["Wanda", "Kimball", null, "802-555-0176", "shortlisted", "2026-05-29", "walk-in"],
        ["Trevor", "Nash", "trevor.nash@mail.example", "802-555-0178", "new", "2026-05-30", "website"],
        ["Elise", "Gagnon", "elise.gagnon@mail.example", "802-555-0180", "interviewed", "2026-06-01", "website"],
        ["Pavel", "Sorokin", "pavel.sorokin@post.example", "802-555-0182", "new", "2026-06-02", "job board"],
        ["Hazel", "Dunmore", "hazel.dunmore@mail.example", "802-555-0184", "new", "2026-06-04", "website"],
    ];
    const counter = [
        ["Jenna", "Lafleur", "jenna.lafleur@mail.example", "802-555-0186", "new", "2026-06-01", "website"],
        ["Shelby", "Roy", "shelbyroy@post.example", "802-555-0110", "shortlisted", "2026-06-02", "website"],
        ["Arturo", "Mena", "arturo.mena@mail.example", "802-555-0189", "new", "2026-06-03", "job board"],
        ["Kim", "Sutter", null, "802-555-0191", "new", "2026-06-05", "walk-in"],
        ["Leah", "Brandt", "leah.brandt@post.example", "802-555-0193", "interviewed", "2026-06-05", "website"],
        ["Omar", "Saleh", "omar.saleh@mail.example", null, "new", "2026-06-07", "website"],
    ];
    const driver = [
        ["Rick", "Fontaine", "rick.fontaine@mail.example", "802-555-0195", "hired", "2026-02-10", "referral"],
        ["Gail", "Morrow", "gail.morrow@mail.example", "802-555-0197", "rejected", "2026-02-12", "website"],
    ];
    const build = (rows, jobId, first) => rows.map(([firstName, lastName, email, phone, stage, appliedOn, source], i) => (
        { id: "app_" + (first + i), jobId, firstName, lastName, email, phone, stage, appliedOn, source }
    ));
    const applicants = [
        ...build(baker, "job_31", 2210),
        ...build(counter, "job_33", 2270),
        ...build(driver, "job_27", 2105),
    ];
    const jobs = [
        { id: "job_33", title: "Counter help", status: "open", postedOn: "2026-05-30" },
        { id: "job_31", title: "Weekend baker", status: "open", postedOn: "2026-05-10" },
        { id: "job_27", title: "Delivery driver", status: "closed", postedOn: "2026-02-08" },
    ];
    const byId = (id) => {
        const found = applicants.filter(a => a.id === id)[0];
        if (!found) throw new Error("Applicant not found: " + id);
        return found;
    };
    const stages = ["new", "shortlisted", "interviewed", "hired", "rejected", "withdrawn"];
    let calls = 0;
    let sent = 0;
    return {
        listJobs() {
            return jobs.map(j => ({ ...j, applicantCount: applicants.filter(a => a.jobId === j.id).length }));
        },
        listApplicants({ jobId, page = 1 }) {
            if (!jobs.some(j => j.id === jobId)) throw new Error("Job not found: " + jobId);
            const all = applicants.filter(a => a.jobId === jobId);
            return {
                applicants: all.slice((page - 1) * 20, page * 20).map(a => ({ ...a })),
                total: all.length,
                nextPage: page * 20 < all.length ? page + 1 : null,
            };
        },
        sendEmail({ applicantId, subject, body }) {
            const applicant = byId(applicantId);
            if (!applicant.email) throw new Error("Applicant " + applicantId + " has no email address");
            if (!subject || !body) throw new Error("Subject and body are required");
            calls += 1;
            if (calls % 9 === 4) throw new Error("Mail service busy, try again");
            sent += 1;
            return { messageId: "mail_" + (70300 + sent), to: applicant.email };
        },
        updateApplicant({ applicantId, stage }) {
            const applicant = byId(applicantId);
            if (stages.indexOf(stage) < 0) throw new Error("Unknown stage: " + stage);
            applicant.stage = stage;
            return { ...applicant };
        },
    };
}
