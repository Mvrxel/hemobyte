// tasks/lookup.js with awaited tools: one result is the argument of the next call.
const members = ["lee", "kai", "ada", "sam"];
runScripts(3200, i => `"use strict";
const member = await findMember("${members[i % 4]}@example.test");
const plan = await quota(member.team);
const answer = {team: member.team, free: plan.seats - plan.used};
return answer;`, i => ({
    findMember: email => ({ team: "T" + members.indexOf(email.split("@")[0]) }),
    quota: team => ({ seats: 12 + Number(team[1]), used: i % 11 })
}));
