(now) => {
    const projects = [
        { id: "prj_5kd2", number: "2025-08", name: "Kindergarten Lerchenweg", clientName: "Gemeinde Altmoor", status: "active" },
        { id: "prj_7ha9", number: "2025-11", name: "Haus Brenner", clientName: "Katrin und Jens Brenner", status: "active" },
        { id: "prj_8mx4", number: "2026-02", name: "Attic conversion Seidel", clientName: "Monika Seidel", status: "active" },
        { id: "prj_3qe1", number: "2024-19", name: "Bakery Thoma", clientName: "Thoma Backwaren", status: "completed" },
    ];
    const phases = {
        prj_5kd2: [
            { id: "ph_501", name: "Concept design", plannedHours: 90, startsOn: "2025-10-01", endsOn: "2025-12-19" },
            { id: "ph_502", name: "Detailed design", plannedHours: 210, startsOn: "2026-01-12", endsOn: "2026-07-31" },
        ],
        prj_7ha9: [
            { id: "ph_701", name: "Survey", plannedHours: 40, startsOn: "2026-01-12", endsOn: "2026-01-30" },
            { id: "ph_702", name: "Concept design", plannedHours: 95, startsOn: "2026-01-26", endsOn: "2026-02-27" },
            { id: "ph_703", name: "Planning application", plannedHours: 80, startsOn: "2026-03-02", endsOn: "2026-04-17" },
            { id: "ph_704", name: "Detailed design", plannedHours: 180, startsOn: "2026-04-13", endsOn: "2026-07-10" },
            { id: "ph_705", name: "Tender", plannedHours: 45, startsOn: "2026-06-15", endsOn: "2026-08-14" },
            { id: "ph_706", name: "Site supervision", plannedHours: 160, startsOn: "2026-09-01", endsOn: "2027-03-31" },
        ],
        prj_8mx4: [
            { id: "ph_801", name: "Survey", plannedHours: 16, startsOn: "2026-02-02", endsOn: "2026-02-13" },
            { id: "ph_802", name: "Concept design", plannedHours: 60, startsOn: "2026-02-16", endsOn: "2026-06-30" },
        ],
        prj_3qe1: [
            { id: "ph_301", name: "Site supervision", plannedHours: 120, startsOn: "2025-03-03", endsOn: "2025-11-28" },
        ],
    };

    // Working days from Monday 12 January to Tuesday 30 June 2026
    const monthLengths = [31, 28, 31, 30, 31, 30];
    const days = [];
    let weekday = 3; // 1 January 2026 is a Thursday, 0 stands for Monday
    for (let m = 0; m < 6; m++) {
        for (let d = 1; d <= monthLengths[m]; d++) {
            const day = "2026-0" + (m + 1) + "-" + (d < 10 ? "0" : "") + d;
            if (weekday < 5 && day >= "2026-01-12") days.push(day);
            weekday = (weekday + 1) % 7;
        }
    }

    const people = ["Ute Falk", "Bastian Roth", "Ilka Moor"];
    const notes = [null, "Drawings", "Call with the client", null, "Site visit", "Corrections", null];
    const entries = [];
    let brennerCount = 0;
    for (let i = 0; i < 225; i++) {
        const date = days[Math.floor(i * days.length / 225)];
        let projectId = "prj_7ha9";
        let phaseId = null;
        if (i % 5 === 1) {
            projectId = "prj_5kd2";
            phaseId = "ph_502";
        } else if (i % 5 === 4) {
            projectId = date < "2026-02-02" ? "prj_5kd2" : "prj_8mx4";
            phaseId = date < "2026-02-02" ? "ph_502" : date < "2026-02-16" ? "ph_801" : "ph_802";
        } else {
            const n = brennerCount++;
            if (n < 13) phaseId = "ph_701";
            else if (n < 42) phaseId = "ph_702";
            else if (n < 73) phaseId = "ph_703";
            else if (n < 124 || n % 2 === 0) phaseId = "ph_704";
            else phaseId = "ph_705";
            if (n === 37 || n === 70 || n === 105) phaseId = null;
        }
        entries.push({
            id: "te_" + (4100 + i),
            projectId: projectId,
            phaseId: phaseId,
            personName: people[(i * 2 + Math.floor(i / 7)) % 3],
            date: date,
            minutes: 45 + ((i * 7) % 12) * 30,
            note: notes[i % 7],
        });
    }

    return {
        listProjects({ status }) {
            return projects.filter(p => !status || p.status === status);
        },
        getProject({ id }) {
            const project = projects.find(p => p.id === id);
            if (!project) throw new Error("Project not found: " + id);
            return Object.assign({}, project, { phases: phases[id] });
        },
        listTimeEntries({ projectId, from, to, page = 1 }) {
            const found = entries.filter(e =>
                (!projectId || e.projectId === projectId) && (!from || e.date >= from) && (!to || e.date <= to));
            return { entries: found.slice((page - 1) * 50, page * 50), nextPage: page * 50 < found.length ? page + 1 : null };
        },
    };
}
