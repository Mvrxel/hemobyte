(now) => {
    const policies = [
        { id: "pol_31", title: "Gifts and Hospitality Policy", version: "3.0", status: "published", publishedOn: "2026-02-16", confirmBy: "2026-03-13", owner: "Compliance" },
        { id: "pol_30", title: "Remote Working Policy", version: "2.1", status: "published", publishedOn: "2025-11-03", confirmBy: null, owner: "Human Resources" },
        { id: "pol_28", title: "Information Security Policy", version: "5.0", status: "published", publishedOn: "2025-09-15", confirmBy: "2025-10-10", owner: "IT Security" },
        { id: "pol_32", title: "Use of AI Tools at Work", version: "0.4", status: "draft", publishedOn: null, confirmBy: null, owner: "Compliance" },
        { id: "pol_25", title: "Speak Up and Whistleblowing Policy", version: "2.0", status: "published", publishedOn: "2025-01-20", confirmBy: "2025-02-14", owner: "Compliance" },
        { id: "pol_19", title: "Travel and Expenses Policy", version: "4.2", status: "published", publishedOn: "2024-06-03", confirmBy: null, owner: "Finance" },
        { id: "pol_12", title: "Gifts and Hospitality Policy", version: "2.0", status: "archived", publishedOn: "2022-05-09", confirmBy: "2022-06-03", owner: "Compliance" },
    ];
    const first = ["Amelia", "Ben", "Carys", "Dev", "Ellen", "Farah", "Gareth", "Hannah", "Imran", "Jodie", "Kieran", "Laura", "Marcus", "Nadia", "Oliver", "Parveen", "Quentin", "Rhian", "Stuart", "Tara", "Uma", "Victor", "Wendy", "Yusuf", "Zoe", "Alistair"];
    const last = ["Abbott", "Begum", "Campbell", "Davies", "Eastwood", "Fraser", "Griffiths", "Hussain", "Ingham", "Jenkins", "Khan", "Llewellyn", "Mackay", "Norris", "Osborne", "Patel", "Reid", "Sutton", "Thornton", "Underhill", "Vaughan", "Walsh", "Yates"];
    const offices = ["Leeds", "Birmingham", "Leeds", "Bristol", "Glasgow", "Birmingham", "Leeds", "Cardiff"];
    const departments = ["Sales", "Operations", "Warehouse", "Finance", "Customer Service", "Purchasing", "Warehouse", "Marketing", "Engineering"];
    const employees = [];
    const confirmations = [];
    for (let i = 0; i < 163; i++) {
        const name = first[i % 26] + " " + last[(i * 7) % 23];
        const department = departments[i % 9];
        const onLeave = i % 21 === 9;
        const pending = i % 5 === 3 || i % 13 === 6 || onLeave && i % 2 === 1;
        const id = "E" + (20100 + i * 3);
        const noMailbox = department === "Warehouse" && i % 4 === 2 && i % 7 < 2;
        const day = 17 + (i * 5) % 24;
        const date = day <= 28 ? "2026-02-" + day : "2026-03-" + (day - 28 < 10 ? "0" : "") + (day - 28);
        employees.push({
            id, name, email: noMailbox ? null : name.toLowerCase().replace(" ", ".") + "@pennard-supplies.example",
            office: offices[(i * 3) % 8], department, status: onLeave ? "on_leave" : "active",
            leaveUntil: onLeave && i % 4 !== 1 ? "2026-0" + (4 + i % 5) + "-30" : null,
        });
        confirmations.push({
            employeeId: id, policyId: "pol_31", status: pending ? "pending" : "confirmed",
            confirmedAt: pending ? null : date + "T" + (10 + i % 7) + ":" + (10 + (i * 11) % 49) + ":00Z",
            dueDate: "2026-03-13", remindersSent: 0,
        });
    }
    let sendCalls = 0;
    let sent = 0;
    const page50 = (list, page) => ({ items: list.slice((page - 1) * 50, page * 50), next: page * 50 < list.length ? page + 1 : null });
    return {
        listPolicies({ status } = {}) {
            const found = policies.filter(p => !status || p.status === status);
            found.sort((a, b) => (a.publishedOn || "9999") < (b.publishedOn || "9999") ? 1 : -1);
            return { policies: found };
        },
        listConfirmations({ policyId, page = 1 }) {
            const policy = policies.find(p => p.id === policyId);
            if (!policy) throw new Error("Unknown policy: " + policyId);
            let list = [];
            if (policyId === "pol_31") {
                list = confirmations;
            } else if (policy.status === "published" && policy.confirmBy) {
                list = employees.map(e => ({ employeeId: e.id, policyId, status: "confirmed", confirmedAt: policy.publishedOn + "T12:00:00Z", dueDate: policy.confirmBy, remindersSent: 0 }));
            }
            const result = page50(list, page);
            return { confirmations: result.items.map(c => ({ ...c })), total: list.length, nextPage: result.next };
        },
        listEmployees({ office, page = 1 } = {}) {
            const list = employees.filter(e => !office || e.office === office);
            const result = page50(list, page);
            return { employees: result.items, total: list.length, nextPage: result.next };
        },
        sendReminder({ policyId, employeeId, dueDate, note }) {
            if (!policies.some(p => p.id === policyId)) throw new Error("Unknown policy: " + policyId);
            const employee = employees.find(e => e.id === employeeId);
            if (!employee) throw new Error("Unknown employee: " + employeeId);
            sendCalls++;
            if (sendCalls % 8 === 5) throw new Error("Mail service busy, try again");
            if (employee.email === null) throw new Error("No email address for employee " + employeeId);
            const confirmation = policyId === "pol_31" ? confirmations.find(c => c.employeeId === employeeId) : null;
            if (confirmation) {
                confirmation.dueDate = dueDate;
                confirmation.remindersSent++;
            }
            sent++;
            return { reminderId: "rem_" + (7000 + sent), sentTo: employee.email };
        },
    };
}
