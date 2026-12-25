(now) => {
    const firstNames = ["Aoife", "Marcus", "Lina", "Declan", "Sofia", "Patrick", "Wei", "Niamh", "Andrei", "Grace", "Tariq", "Emma", "Cillian", "Joana", "Peter", "Ruth", "Karol", "Orla", "Vikram"];
    const lastNames = ["Byrne", "Kowalski", "Murphy", "Santos", "Chen", "Doyle", "Ionescu", "Walsh", "Khan", "Nolan", "Fischer", "Reilly", "Osei", "Brennan", "Silva", "Quinn", "Moran"];
    const jobs = [
        ["JOB-711", "Claims Handler"], ["JOB-714", "Actuarial Analyst"], ["JOB-718", "Customer Service Agent"], ["JOB-722", "Underwriter"],
        ["JOB-725", "IT Support Specialist"], ["JOB-729", "Compliance Officer"], ["JOB-733", "Data Engineer"], ["JOB-740", "Office Administrator"],
    ];
    const sources = [
        "linkedin", "careers_page", "indeed", "linkedin", "employee_referral", "careers_page", "indeed", "linkedin", "job_fair", "careers_page",
        "linkedin", "agency", "indeed", "careers_page", "linkedin", "employee_referral", "indeed", "careers_page", "linkedin", "indeed", "agency",
    ];
    const hiredEvery = { linkedin: 27, careers_page: 14, indeed: 33, employee_referral: 5, agency: 7, job_fair: 9 };
    const otherStages = ["rejected", "rejected", "withdrawn", "rejected", "interview", "rejected", "screening", "rejected", "offer", "rejected", "rejected"];
    const monthDays = [31, 28, 31, 30, 31, 30, 31];
    const two = n => (n < 10 ? "0" : "") + n;
    const seen = {};
    const applications = [];
    for (let i = 0; i < 344; i++) {
        let day = 2 + Math.floor(i * 0.53);
        let month = 0;
        while (day > monthDays[month]) {
            day -= monthDays[month];
            month++;
        }
        const source = i % 57 === 31 ? null : sources[(i * 8) % 21];
        const count = seen[source] = (seen[source] || 0) + 1;
        const [jobId, jobTitle] = jobs[(i * 3 + (i >> 4)) % 8];
        let stage = otherStages[i % 11];
        // Applications from the first months are all decided by now.
        if (i < 220 && stage !== "withdrawn") stage = "rejected";
        if (i > 310) stage = i % 3 === 0 ? "screening" : "new";
        else if (source && count % hiredEvery[source] === 3) stage = "hired";
        applications.push({
            id: "APP-" + (150200 + i),
            candidateName: firstNames[i % 19] + " " + lastNames[(i * 5) % 17],
            jobId,
            jobTitle,
            source,
            stage,
            submittedAt: "2026-" + two(month + 1) + "-" + two(day) + "T" + two(8 + i % 10) + ":" + two((i * 13) % 60) + ":00Z",
        });
    }
    applications.sort((a, b) => a.submittedAt < b.submittedAt ? -1 : a.submittedAt > b.submittedAt ? 1 : 0);
    return {
        listApplications({ submittedFrom, submittedTo, jobId, page = 1 }) {
            const found = applications.filter(a => {
                const date = a.submittedAt.slice(0, 10);
                return (!submittedFrom || date >= submittedFrom) && (!submittedTo || date <= submittedTo) && (!jobId || a.jobId === jobId);
            });
            return {
                applications: found.slice((page - 1) * 100, page * 100),
                total: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
    };
}
