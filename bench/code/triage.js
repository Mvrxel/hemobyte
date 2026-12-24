// tasks/triage.js with awaited tools: page through issues, inspect each once and assign the urgent ones.
runScripts(600, i => `"use strict";
const seen = {};
const urgent = [];
let cursor = "p${i % 3}";
while (cursor) {
    const page = await listIssues(cursor);
    for (const id of page.ids) {
        if (seen[id]) continue;
        seen[id] = true;
        const issue = await inspectIssue(id);
        if (issue.open && issue.priority === 1) urgent.push(id);
    }
    cursor = page.next;
}
for (const id of urgent) await assign(id, "on-call");
const answer = {reviewed: Object.keys(seen).length, notified: await notify("on-call", urgent)};
return answer;`, i => {
    const owners = {};
    return {
        listIssues: cursor => {
            const page = Number(cursor[1]);
            return { ids: [page * 3 + 1, page * 3 + 2, page * 3 + 3, page * 3 + 4], next: page < 4 ? "p" + (page + 1) : null };
        },
        inspectIssue: id => ({ priority: (id + i) % 3, open: id % 4 !== 0 }),
        assign: (id, owner) => { owners[id] = owner; },
        notify: (owner, ids) => ids.filter(id => owners[id] === owner).length
    };
});
