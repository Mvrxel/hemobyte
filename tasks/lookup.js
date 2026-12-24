const findMember = tool("findMember", email => ({
    "lee@example.test": {team: "T7"},
    "kai@example.test": {team: "T3"}
})[email]);
const quota = tool("quota", team => ({
    T3: {seats: 20, used: 17},
    T7: {seats: 12, used: 5}
})[team]);

const member = findMember("lee@example.test");
const plan = quota(member.team);
complete({team: member.team, free: plan.seats - plan.used});
