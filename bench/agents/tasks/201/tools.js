(now) => {
    const projects = [
        { id: "PRJ-2207", name: "e-Prescribing Rollout", phase: "rollout", managerId: "tm-31" },
        { id: "PRJ-2231", name: "Bed Management Screens", phase: "preparation", managerId: "tm-52" },
        { id: "PRJ-2098", name: "e-Prescribing Tender", phase: "closed", managerId: "tm-31" },
    ];
    const members = [
        { id: "tm-31", name: "Catherine Doyle", role: "Programme manager", organisation: "St. Anne's Hospital" },
        { id: "tm-34", name: "Dr. Samir Patel", role: "Clinical lead", organisation: "Northgate Hospital" },
        { id: "tm-37", name: "Laura Whitcombe", role: "Chief pharmacist", organisation: "St. Anne's Hospital" },
        { id: "tm-40", name: "Ben Okafor", role: "Integration engineer", organisation: "Group IT" },
        { id: "tm-43", name: "Megan Rhys", role: "Training lead", organisation: "Northgate Hospital" },
        { id: "tm-46", name: "Tobias Lenz", role: "Supplier project lead", organisation: "Medisign" },
    ];
    const milestones = [
        { id: "MS-01", name: "Test environment ready", dueDate: "2026-05-29", ownerId: "tm-46", status: "reached", reachedOn: "2026-06-03" },
        { id: "MS-02", name: "Drug catalogue loaded", dueDate: "2026-07-10", ownerId: "tm-37", status: "reached", reachedOn: "2026-07-09" },
        { id: "MS-03", name: "Data protection approval", dueDate: "2026-07-31", ownerId: "tm-31", status: "reached", reachedOn: "2026-08-14" },
        { id: "MS-04", name: "Go-live St. Anne's Hospital", dueDate: "2026-10-19", ownerId: "tm-31", status: "open", reachedOn: null },
        { id: "MS-05", name: "Go-live Northgate Hospital", dueDate: "2026-11-16", ownerId: "tm-34", status: "open", reachedOn: null },
        { id: "MS-06", name: "Go-live Children's Clinic", dueDate: "2026-12-07", ownerId: "tm-34", status: "open", reachedOn: null },
        { id: "MS-07", name: "Lab system interface approved", dueDate: "2026-09-11", ownerId: "tm-40", status: "open", reachedOn: null },
        { id: "MS-08", name: "Pilot on ward 4B finished", dueDate: "2026-09-18", ownerId: "tm-37", status: "open", reachedOn: null },
        { id: "MS-09", name: "Fax fallback set up", dueDate: "2026-09-04", ownerId: "tm-40", status: "cancelled", reachedOn: null },
        { id: "MS-10", name: "Ward champions trained", dueDate: "2026-10-02", ownerId: "tm-43", status: "open", reachedOn: null },
        { id: "MS-11", name: "Handover to operations", dueDate: "2027-01-29", ownerId: "tm-31", status: "open", reachedOn: null },
        { id: "MS-12", name: "Night support plan agreed", dueDate: "2026-10-09", ownerId: null, status: "open", reachedOn: null },
    ];
    const risks = [
        { id: "R-03", title: "Too few tablets on the surgical wards", level: "high", probability: 4, impact: 4, status: "open", ownerId: "tm-31", nextReview: "2026-09-30" },
        { id: "R-05", title: "Drug catalogue delivered late", level: "high", probability: 4, impact: 4, status: "closed", ownerId: "tm-37", nextReview: null },
        { id: "R-06", title: "Low turnout at the training sessions", level: "medium", probability: 3, impact: 3, status: "open", ownerId: "tm-43", nextReview: "2026-10-07" },
        { id: "R-08", title: "Allergy data missing for transferred patients", level: "high", probability: 3, impact: 5, status: "open", ownerId: "tm-34", nextReview: "2026-09-28" },
        { id: "R-09", title: "Wifi gaps in the old wing", level: "medium", probability: 4, impact: 2, status: "open", ownerId: "tm-40", nextReview: "2026-10-14" },
        { id: "R-11", title: "Supplier support not staffed at night", level: "high", probability: 4, impact: 4, status: "open", ownerId: null, nextReview: "2026-10-01" },
        { id: "R-12", title: "Label printers use two paper sizes", level: "low", probability: 2, impact: 2, status: "open", ownerId: "tm-37", nextReview: null },
        { id: "R-13", title: "Budget for overtime used up", level: "medium", probability: 2, impact: 4, status: "closed", ownerId: "tm-31", nextReview: null },
    ];
    const channels = ["general", "eprescribing-steering", "eprescribing-team", "pharmacy"];
    let posted = 0;

    const checkProject = (projectId) => {
        if (!projects.some(p => p.id === projectId)) throw new Error("Project not found: " + projectId);
    };
    return {
        searchProjects({ query }) {
            const text = query.toLowerCase();
            return { projects: projects.filter(p => p.name.toLowerCase().indexOf(text) >= 0) };
        },
        listMilestones({ projectId }) {
            checkProject(projectId);
            return { milestones: projectId === "PRJ-2207" ? milestones : [] };
        },
        listRisks({ projectId, status }) {
            checkProject(projectId);
            return { risks: projectId === "PRJ-2207" ? risks.filter(r => !status || r.status === status) : [] };
        },
        listTeamMembers({ projectId }) {
            checkProject(projectId);
            return { members: projectId === "PRJ-2207" ? members : members.slice(0, 1) };
        },
        postMessage({ channel, text }) {
            const name = channel.charAt(0) === "#" ? channel.slice(1) : channel;
            if (channels.indexOf(name) < 0) throw new Error("Channel not found: " + channel);
            if (!text) throw new Error("The message is empty");
            posted++;
            return { messageId: "m-" + (884120 + posted), channel: "#" + name };
        },
    };
}
