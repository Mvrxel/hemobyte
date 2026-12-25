(now) => {
    const teams = [
        { id: "team_cards", name: "Cards", leadAgentId: "ag_101" },
        { id: "team_online", name: "Online Banking", leadAgentId: "ag_106" },
        { id: "team_mortgage", name: "Mortgages", leadAgentId: "ag_112" },
        { id: "team_savings", name: "Savings and Pensions", leadAgentId: "ag_116" },
        { id: "team_business", name: "Business Accounts", leadAgentId: "ag_120" },
    ];
    // id, name, team, first day, share of the answers, scores the agent gets in turn
    const people = [
        ["ag_101", "Marguerite Leclair", "team_cards", "2017-04-03", 3, [5, 4, 5, 5, 4, 5]],
        ["ag_102", "Samir Haddad", "team_cards", "2021-09-13", 4, [5, 5, 4, 5, 3, 5, 5]],
        ["ag_103", "Kelly Vandermeer", "team_cards", "2023-02-01", 4, [4, 5, 5, 4, 5]],
        ["ag_104", "Andrei Popescu", "team_cards", "2024-06-17", 3, [5, 3, 5, 4, 5, 5, 4]],
        ["ag_105", "Nadine Osei", "team_cards", "2026-08-24", 1, [4, 5, 5]],
        ["ag_106", "Gavin Threlfall", "team_online", "2015-11-02", 2, [4, 5, 4, 5, 3]],
        ["ag_107", "Lucía Ferrer", "team_online", "2020-01-20", 5, [4, 5, 3, 5, 4, 2, 5]],
        ["ag_108", "Darren Pollitt", "team_online", "2022-05-09", 5, [3, 4, 2, 5, 3, 4, 1, 4]],
        ["ag_109", "Hyun-woo Baek", "team_online", "2023-10-30", 4, [5, 4, 4, 5, 3, 5]],
        ["ag_110", "Chloe Abernathy", "team_online", "2025-03-03", 4, [4, 3, 5, 2, 4]],
        ["ag_111", "Tarek Mansour", "team_online", "2026-09-07", 1, [2, 4, 3]],
        ["ag_112", "Beatrix Holm", "team_mortgage", "2016-08-15", 2, [5, 5, 4, 5]],
        ["ag_113", "Joseph Adu", "team_mortgage", "2019-03-25", 3, [4, 5, 5, 3, 5, 5]],
        ["ag_114", "Renata Kovac", "team_mortgage", "2022-11-07", 3, [5, 4, 5, 4, 5]],
        ["ag_115", "Miles Farnham", "team_mortgage", "2024-01-08", 2, [4, 5, 4, 5, 4]],
        ["ag_116", "Odette Marchand", "team_savings", "2014-02-10", 2, [5, 4, 5, 5]],
        ["ag_117", "Craig Sowerby", "team_savings", "2021-06-28", 3, [5, 5, 4, 5, 5, 3]],
        ["ag_118", "Fatima Zahra Idrissi", "team_savings", "2023-08-14", 3, [5, 5, 5, 4]],
        ["ag_119", "Elliot Brandreth", "team_savings", "2025-09-01", 2, [4, 5, 5, 4, 3]],
        ["ag_120", "Simone Achterberg", "team_business", "2018-05-22", 2, [4, 5, 3, 5]],
        ["ag_121", "Dwayne Pickering", "team_business", "2020-10-05", 4, [3, 4, 5, 2, 4, 4]],
        ["ag_122", "Aisling Corrigan", "team_business", "2022-02-14", 4, [5, 4, 4, 3, 5, 5, 4]],
        ["ag_123", "Viktor Sandgren", "team_business", "2024-09-16", 3, [4, 2, 5, 3, 4]],
    ];
    const agents = people.map(([id, name, teamId, startedOn], i) => ({ id, name, teamId, startedOn, workload: i % 5 === 3 ? "part_time" : "full_time" }));

    const days = [];
    for (const [month, first, last] of [["06", 15, 30], ["07", 1, 31], ["08", 1, 31], ["09", 1, 30], ["10", 1, 7]]) {
        for (let d = first; d <= last; d++) days.push("2026-" + month + "-" + (d < 10 ? "0" : "") + d);
    }
    const slots = [];
    people.forEach((p, i) => {
        for (let k = 0; k < p[4]; k++) slots.push(i);
    });
    const comments = ["Quick and friendly.", "Had to explain everything twice.", "Thank you!", "Waited too long on the phone.", "Problem solved in five minutes.", "Still waiting for the letter you promised."];
    const channels = ["phone", "chat", "phone", "email", "chat"];

    const responses = [];
    const given = people.map(() => 0);
    const count = 460;
    for (let i = 0; i < count; i++) {
        const day = days[Math.floor((i * days.length) / count)];
        let who = slots[(i * 11) % slots.length];
        if (people[who][3] > day) who = 1;
        const byAgent = i % 31 !== 12;
        const commentOnly = i % 27 === 9;
        const scores = people[who][5];
        const score = byAgent ? scores[given[who]++ % scores.length] : 3 + (i % 3);
        responses.push({
            id: "sr_" + (204100 + i),
            ticketId: "T-" + (771000 + i * 17),
            agentId: byAgent ? people[who][0] : null,
            channel: channels[i % 5],
            score: commentOnly ? null : score,
            comment: commentOnly || i % 7 === 0 ? comments[i % 6] : null,
            submittedOn: day,
        });
    }

    return {
        listTeams() {
            return { teams };
        },
        listAgents({ teamId }) {
            if (teamId && !teams.some(t => t.id === teamId)) throw new Error("Unknown team " + teamId);
            return { agents: agents.filter(a => !teamId || a.teamId === teamId) };
        },
        listSurveyResponses({ from, to, page = 1 }) {
            const found = responses.filter(r => r.submittedOn >= from.slice(0, 10) && r.submittedOn <= to.slice(0, 10));
            return { responses: found.slice((page - 1) * 100, page * 100), total: found.length, nextPage: page * 100 < found.length ? page + 1 : null };
        },
    };
}
