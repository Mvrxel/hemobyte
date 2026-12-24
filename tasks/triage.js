"use strict";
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
const answer = {reviewed: Object.keys(seen).length, notified: notify("on-call", urgent)};
answer;
