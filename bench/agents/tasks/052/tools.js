(now) => {
    const jobs = [
        { id: "JOB-3108", title: "Contact Centre Adviser", location: "Leeds", status: "open", positions: 18, recruiter: "Hannah Moss", openedOn: "2026-01-12" },
        { id: "JOB-3111", title: "Contact Centre Team Leader", location: "Leeds", status: "open", positions: 2, recruiter: "Hannah Moss", openedOn: "2026-01-19" },
        { id: "JOB-3094", title: "Contact Centre Adviser", location: "Cardiff", status: "open", positions: 10, recruiter: "Owen Pritchard", openedOn: "2025-12-01" },
        { id: "JOB-3120", title: "Complaints Handler", location: "Leeds", status: "on_hold", positions: 3, recruiter: "Hannah Moss", openedOn: "2026-02-02" },
        { id: "JOB-2876", title: "Contact Centre Adviser", location: "Leeds", status: "closed", positions: 12, recruiter: "Simon Archer", openedOn: "2025-05-06" },
        { id: "JOB-3115", title: "Workforce Planner", location: "Manchester", status: "open", positions: 1, recruiter: "Owen Pritchard", openedOn: "2026-01-26" },
    ];
    const firstNames = ["Amelia", "Callum", "Priya", "Joshua", "Zainab", "Ryan", "Chloe", "Imran", "Megan", "Tomasz", "Leah", "Nathan", "Aaliyah", "Connor", "Beth", "Kwame", "Ellie"];
    const lastNames = ["Hartley", "Hussain", "Barker", "Nowak", "Shaw", "Okoro", "Walsh", "Patel", "Dobson", "Lister", "Mensah", "Firth", "Kaur"];
    const screeners = ["Hannah Moss", "Dev Chauhan", "Rosie Clegg"];
    // Scores of the 61 people in the phone screen stage for the Leeds adviser job, in order of candidate id.
    const scores = [
        7.5, 4, 6, 8, null, 3.5, 9, 5, 7, 6.5, 2, 8.5, 4.5,
        7, 5.5, null, 9.5, 3, 6, 7.5, 4, 8, 1.5, 7, 5,
        6.5, 8, null, 4.5, 7, 3, 9, 6, 2.5, 7.5, 8, 4,
        null, 7, 5.5, 3.5, 8.5, 6.5, 4, 7, null, 9, 2, 5,
        7.5, 4.5, 8, 3, 6, 7, null, 10, 4, 7.5, 6.5, 3.5,
    ];
    const otherStages = ["applied", "withdrawn", "applied", "rejected", "applied"];
    const candidates = [];
    const add = (jobId, stage, score, reason) => {
        const n = candidates.length;
        const fullName = firstNames[n % 17] + " " + lastNames[(n * 3) % 13];
        candidates.push({
            id: "CAN-" + (40210 + n * 3),
            jobId,
            fullName,
            email: fullName.toLowerCase().replace(" ", ".") + (n % 4 === 0 ? "" : 70 + n % 29) + "@mail.example",
            phone: n % 23 === 11 ? null : "+44 7700 900" + (100 + n * 5),
            stage,
            phoneScreenScore: score,
            screenedBy: score === null ? null : screeners[n % 3],
            appliedOn: "2026-0" + (n % 3 === 2 ? 2 : 1) + "-" + (13 + n % 7),
            rejectionReason: reason,
        });
    };
    for (let i = 0; i < scores.length; i++) {
        add("JOB-3108", "phone_screen", scores[i], null);
        if (i % 6 === 2) {
            const stage = otherStages[(i / 6 | 0) % 5];
            add("JOB-3108", stage, null, stage === "rejected" ? "requirements_not_met" : null);
        }
        if (i % 9 === 4) add("JOB-3094", "phone_screen", 3 + i % 7, null);
        if (i % 20 === 7) add("JOB-3111", "phone_screen", 6 + i % 4, null);
    }
    return {
        listJobs({ status }) {
            return { jobs: jobs.filter(j => !status || j.status === status) };
        },
        listCandidates({ jobId, stage, page = 1 }) {
            if (!jobs.some(j => j.id === jobId)) throw new Error("Job not found: " + jobId);
            const found = candidates.filter(c => c.jobId === jobId && (!stage || c.stage === stage));
            return {
                candidates: found.slice((page - 1) * 25, page * 25).map(c => ({ ...c })),
                total: found.length,
                nextPage: page * 25 < found.length ? page + 1 : null,
            };
        },
        moveCandidate({ candidateId, stage, rejectionReason }) {
            const candidate = candidates.find(c => c.id === candidateId);
            if (!candidate) throw new Error("Candidate not found: " + candidateId);
            if (stage === "rejected" && !rejectionReason) throw new Error("rejectionReason is required for the stage rejected");
            if (stage !== "rejected" && rejectionReason) throw new Error("rejectionReason is only allowed for the stage rejected");
            candidate.stage = stage;
            candidate.rejectionReason = rejectionReason || null;
            return { ...candidate };
        },
    };
}
