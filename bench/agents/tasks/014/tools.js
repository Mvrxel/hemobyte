(now) => {
    const teams = [
        { id: "team_31", name: "U8 Foxes", ageGroup: "U8", homePitch: "Mill Lane 2", folded: false },
        { id: "team_32", name: "U9 Kestrels", ageGroup: "U9", homePitch: "Mill Lane 2", folded: false },
        { id: "team_33", name: "U10 Badgers", ageGroup: "U10", homePitch: "Mill Lane 1", folded: false },
        { id: "team_34", name: "U12 Girls", ageGroup: "U12", homePitch: "School field", folded: false },
        { id: "team_35", name: "U13 Otters", ageGroup: "U13", homePitch: "School field", folded: false },
        { id: "team_36", name: "U15 Boys", ageGroup: "U15", homePitch: null, folded: false },
        { id: "team_29", name: "U16 Girls", ageGroup: "U16", homePitch: null, folded: true },
    ];
    // Last name, first name, role, teams, joined, left, checks as [applied, issued, valid until]
    const rows = [
        ["Abbey", "Colin", "committee", [], "2014-08-20", null, [["2022-01-10", "2022-02-01", "2025-01-31"]]],
        ["Archer", "Simone", "helper", ["team_32"], "2026-08-24", null, []],
        ["Booth", "Alan", "coach", ["team_35"], "2019-07-02", null, [["2021-08-02", "2021-08-23", "2024-08-22"], ["2024-07-15", "2024-08-06", "2027-08-05"]]],
        ["Colquhoun", "Bea", "helper", ["team_32"], "2025-09-01", null, [["2025-09-03", "2025-09-29", "2028-09-28"]]],
        ["Demir", "Yusuf", "helper", ["team_32"], "2024-08-19", null, [["2024-08-20", "2024-09-12", "2027-09-11"]]],
        ["Donnelly", "Craig", "helper", ["team_35"], "2026-09-01", null, []],
        ["Dunmore", "Phil", "committee", [], "2020-06-15", null, []],
        ["Ellwood", "Margaret", "committee", [], "2011-05-01", null, [["2024-03-04", "2024-03-22", "2027-03-21"]]],
        ["Fenwick", "Lucy", "helper", ["team_31"], "2026-08-30", null, []],
        ["Ferris", "Tom", "helper", ["team_33"], "2023-08-14", null, [["2023-08-15", "2023-09-18", "2026-09-17"]]],
        ["Firth", "Tanya", "helper", ["team_36"], "2026-08-11", null, [["2026-08-28", null, null]]],
        ["Garrow", "Neil", "coach", ["team_36"], "2018-07-30", null, [["2025-01-13", "2025-02-04", "2028-02-03"]]],
        ["Hadley", "Jo", "coach", ["team_34"], "2021-08-09", null, [["2024-08-05", "2024-08-27", "2027-08-26"]]],
        ["Halliday", "Greg", "coach", ["team_32"], "2020-08-17", null, [["2023-06-12", "2023-07-01", "2026-06-30"]]],
        ["Hargreave", "Lewis", "helper", ["team_36"], "2022-09-05", null, [["2022-09-06", "2022-10-03", "2025-10-02"]]],
        ["Kerr", "Anita", "coach", ["team_36"], "2017-08-01", "2026-07-12", [["2024-05-13", "2024-06-03", "2027-06-02"]]],
        ["Lambert", "Zoe", "helper", ["team_35"], "2025-08-18", null, [["2025-08-19", "2025-09-10", "2028-09-09"]]],
        ["Loxley", "Kate", "helper", ["team_32", "team_34"], "2026-08-24", null, []],
        ["Malhotra", "Dev", "helper", ["team_31"], "2025-09-08", null, [["2025-09-09", "2025-10-06", "2028-10-05"]]],
        ["Marsh", "Ellen", "helper", ["team_34"], "2022-08-22", null, [["2022-08-23", "2022-09-14", "2025-09-13"]]],
        ["Mottram", "Ian", "coach", ["team_36"], "2016-07-25", null, [["2020-04-20", "2020-05-19", "2023-05-18"], ["2023-04-24", "2023-05-15", "2026-05-14"]]],
        ["Nair", "Priya", "helper", ["team_34"], "2024-09-02", null, [["2024-09-03", "2024-09-30", "2027-09-29"]]],
        ["Nettles", "Paul", "helper", ["team_32"], "2026-08-24", null, [["2026-09-02", null, null]]],
        ["Oakes", "Martin", "coach", ["team_32"], "2019-08-12", null, [["2022-10-10", "2022-11-03", "2025-11-02"], ["2026-08-31", null, null]]],
        ["Osei", "Nadia", "coach", ["team_33", "team_34"], "2022-07-18", null, [["2025-06-16", "2025-07-08", "2028-07-07"]]],
        ["Pell", "Stuart", "coach", ["team_33"], "2018-08-06", null, [["2021-03-01", "2021-03-24", "2024-03-23"], ["2024-02-19", "2024-03-12", "2027-03-11"]]],
        ["Pocock", "Dean", "helper", ["team_36"], "2023-01-16", null, [["2023-01-17", "2023-02-09", "2026-02-08"]]],
        ["Prior", "Hannah", "coach", ["team_31"], "2025-03-03", null, [["2025-02-24", "2025-03-15", "2028-03-14"]]],
        ["Rudd", "Imogen", "helper", ["team_33"], "2024-08-26", null, [["2024-08-27", "2024-09-19", "2027-09-18"]]],
        ["Sayer", "Fiona", "helper", ["team_35"], "2022-05-09", null, [["2023-05-22", "2023-06-13", "2026-06-12"]]],
        ["Stoll", "Becky", "helper", ["team_36"], "2025-08-25", null, [["2025-08-26", "2025-09-17", "2028-09-16"]]],
        ["Strand", "Owen", "coach", ["team_31", "team_32"], "2023-07-10", null, [["2023-07-11", "2023-08-02", "2026-08-01"], ["2026-06-22", "2026-07-14", "2029-07-13"]]],
        ["Thackray", "Rob", "helper", ["team_34"], "2021-09-13", null, [["2021-09-14", "2021-10-07", "2024-10-06"]]],
        ["Toomey", "Rachel", "helper", ["team_31"], "2025-09-08", null, [["2025-09-09", "2025-10-01", "2028-09-30"]]],
        ["Voss", "Gareth", "helper", ["team_32"], "2021-08-30", "2026-05-31", [["2021-08-31", "2021-09-22", "2024-09-21"]]],
        ["Whitby", "Carl", "helper", ["team_33"], "2024-01-22", null, [["2024-01-23", "2024-02-14", "2027-02-13"]]],
        ["Wren", "Sally", "helper", ["team_36"], "2024-08-12", null, [["2024-08-13", "2024-09-04", "2027-09-03"]]],
    ];
    const volunteers = [];
    const checks = [];
    rows.forEach(([lastName, firstName, role, teamIds, joinedOn, leftOn, list], i) => {
        const id = "vol_" + (204 + i * 3);
        volunteers.push({
            id,
            firstName,
            lastName,
            email: i % 9 === 5 ? null : firstName.toLowerCase() + "." + lastName.toLowerCase() + "@mailbox.example",
            phone: i % 7 === 3 ? null : "07700 900" + (110 + i * 7),
            role,
            teamIds,
            joinedOn,
            leftOn,
        });
        list.forEach(([appliedOn, issuedOn, validUntil], k) => {
            checks.push({
                id: "chk_" + (5100 + i * 10 + k),
                volunteerId: id,
                status: issuedOn ? "cleared" : "in_progress",
                certificateNumber: issuedOn ? "0017" + (48210035 + i * 91357 + k * 1204) : null,
                appliedOn,
                issuedOn,
                validUntil,
            });
        });
    });
    let sent = 0;
    return {
        listTeams({ includeFolded = false } = {}) {
            return { teams: teams.filter(t => includeFolded || !t.folded) };
        },
        listVolunteers({ page = 1 } = {}) {
            return {
                volunteers: volunteers.slice((page - 1) * 20, page * 20),
                total: volunteers.length,
                nextPage: page * 20 < volunteers.length ? page + 1 : null,
            };
        },
        listBackgroundChecks({ volunteerId }) {
            if (!volunteers.some(v => v.id === volunteerId)) throw new Error("No volunteer with id " + volunteerId);
            return { checks: checks.filter(c => c.volunteerId === volunteerId) };
        },
        sendEmail({ to, subject, body }) {
            if (!to || to.indexOf("@") < 1) throw new Error("Not a valid email address: " + to);
            if (!subject || !body) throw new Error("Subject and body are required");
            sent += 1;
            return { messageId: "msg_" + (880 + sent), status: "queued" };
        },
    };
}
