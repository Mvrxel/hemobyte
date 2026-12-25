(now) => {
    const members = [
        { id: "mem_1", name: "Kylie", role: "parent", color: "teal" },
        { id: "mem_2", name: "Greg", role: "parent", color: "grey" },
        { id: "mem_3", name: "Ruby", role: "child", color: "red" },
        { id: "mem_4", name: "Angus", role: "child", color: "blue" },
        { id: "mem_5", name: "Matilda", role: "child", color: "yellow" }
    ];
    const kids = ["mem_3", "mem_4", "mem_5"];
    const two = n => (n < 10 ? "0" : "") + n;

    // 19 January to 4 March 2026; 19 January is a Monday
    const entries = [];
    for (let d = 0; d < 45; d++) {
        const date = d < 13 ? "2026-01-" + two(19 + d) : d < 41 ? "2026-02-" + two(d - 12) : "2026-03-" + two(d - 40);
        const weekday = d % 7;
        const chores = ["Feed the dog", "Unpack the dishwasher", "Set the table"];
        if (weekday === 1) chores.push("Take the bins out");
        if (weekday === 5) chores.push("Vacuum the living room", "Water the veggie patch");
        chores.forEach((chore, c) => {
            const n = entries.length;
            const assignedTo = kids[(d + c) % 3];
            let status = "done";
            let doneBy = assignedTo;
            if (n % 9 === 5) {
                status = "missed";
            } else if (n % 31 === 12) {
                status = "cancelled";
            } else if (n % 7 === 3) {
                // Ruby often steps in for the others
                doneBy = assignedTo === "mem_3" ? "mem_1" : "mem_3";
            } else if (n % 17 === 8) {
                doneBy = "mem_2";
            }
            entries.push({ id: "log_" + (8800 + n), date, chore, assignedTo, status, doneBy: status === "done" ? doneBy : null });
        });
    }

    const daysBefore = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const dayNumber = s => Number(s.slice(0, 4)) * 365 + daysBefore[Number(s.slice(5, 7)) - 1] + Number(s.slice(8, 10));

    return {
        listMembers() {
            return { members: members };
        },
        getChoreLog({ from, to }) {
            if (from > to) throw new Error("`from` must not be after `to`");
            if (dayNumber(to) - dayNumber(from) > 30) throw new Error("A period can have at most 31 days");
            return { entries: entries.filter(e => e.date >= from && e.date <= to) };
        }
    };
}
