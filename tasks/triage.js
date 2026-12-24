const listIssues = tool("listIssues", cursor => ({
    first: {ids: [8, 4], next: "p2"},
    p2: {ids: [4, 9, 2], next: null}
})[cursor]);
const inspectIssue = tool("inspectIssue", id => ({
    8: {priority: 1, open: true},
    4: {priority: 3, open: true},
    9: {priority: 1, open: false},
    2: {priority: 1, open: true}
})[id]);
const assign = tool("assign", (id, owner) => write("issue/" + id, owner));
const notify = tool("notify", (owner, ids) => {
    const assigned = ids.filter(id => store["issue/" + id] === owner);
    write("inbox/" + owner, assigned);
    return assigned.length;
});

const seen = {};
const urgent = [];
let cursor = "first";
while (cursor) {
    const page = listIssues(cursor);
    for (const id of page.ids) {
        if (seen[id]) continue;
        seen[id] = true;
        const issue = inspectIssue(id);
        if (issue.open && issue.priority === 1) urgent.push(id);
    }
    cursor = page.next;
}
for (const id of urgent) assign(id, "on-call");
complete({reviewed: Object.keys(seen).length, notified: notify("on-call", urgent)});
