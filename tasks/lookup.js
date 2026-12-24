"use strict";
const member = findMember("lee@example.test");
const plan = quota(member.team);
const answer = {team: member.team, free: plan.seats - plan.used};
answer;
