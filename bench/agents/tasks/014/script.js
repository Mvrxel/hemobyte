const TODAY = "2026-09-10";

async function allVolunteers() {
  const volunteers = [];
  let page = 1;
  while (page) {
    const result = await tools.listVolunteers({ page });
    volunteers.push(...result.volunteers);
    page = result.nextPage;
  }
  return volunteers;
}

const [{ teams }, volunteers] = await Promise.all([tools.listTeams({}), allVolunteers()]);
if (teams.length === 0) return { emailSent: false, problem: "The club has no teams this season." };

const teamIds = new Set(teams.map((team) => team.id));
const active = volunteers.filter(
  (v) => (v.role === "coach" || v.role === "helper") && (v.leftOn === null || v.leftOn > TODAY),
);
const withTeam = active.filter((v) => v.teamIds.some((id) => teamIds.has(id)));
const withoutTeam = active.filter((v) => !v.teamIds.some((id) => teamIds.has(id)));

function checkState(checks) {
  // A check in progress has no certificate yet, so it neither helps nor replaces an older one.
  const cleared = checks.filter((check) => check.status === "cleared");
  if (cleared.length === 0) return "never";
  return cleared.some((check) => check.validUntil >= TODAY) ? "valid" : "expired";
}

// If one of these calls fails, the script stops here and no incomplete numbers are sent.
const stateById = new Map();
for (let i = 0; i < withTeam.length; i += 10) {
  await Promise.all(
    withTeam.slice(i, i + 10).map(async (v) => {
      const { checks } = await tools.listBackgroundChecks({ volunteerId: v.id });
      stateById.set(v.id, checkState(checks));
    }),
  );
}

const rows = teams
  .map((team) => {
    const row = { team: team.name, valid: 0, expired: 0, never: 0 };
    for (const v of withTeam) {
      if (v.teamIds.includes(team.id)) row[stateById.get(v.id)] += 1;
    }
    return row;
  })
  .sort((a, b) => b.expired + b.never - (a.expired + a.never) || a.team.localeCompare(b.team));

const cells = [
  ["Team", "Valid", "Run out", "Never had one"],
  ...rows.map((row) => [row.team, String(row.valid), String(row.expired), String(row.never)]),
];
const widths = cells[0].map((_, column) => Math.max(...cells.map((line) => line[column].length)));
const lines = cells.map((line) =>
  line
    .map((cell, column) => (column === 0 ? cell.padEnd(widths[column]) : cell.padStart(widths[column])))
    .join(" | "),
);
lines.splice(1, 0, widths.map((width) => "-".repeat(width)).join("-|-"));

const inSeveralTeams = withTeam.some((v) => new Set(v.teamIds.filter((id) => teamIds.has(id))).size > 1);

const body = [
  "Hello Carol,",
  "",
  "Here are our safeguarding numbers as of 10 September 2026. The table shows for each team how many coaches and helpers have a valid background check, how many have one that has run out, and how many have never had one. The teams with the most people without a valid check come first.",
  "",
  ...lines,
  "",
  "People who are still waiting for the result of their first check are counted under \"Never had one\"." +
    (inSeveralTeams ? " People who work with more than one team are counted in each of their teams." : ""),
  "",
  "Kind regards",
].join("\n");

const to = "carol.whitmore@severnvaleyouthleague.example";
const subject = "Safeguarding numbers: background checks per team, 10 September 2026";

let email;
try {
  email = { sent: true, to, subject, ...(await tools.sendEmail({ to, subject, body })) };
} catch (error) {
  email = { sent: false, to, subject, error: error.message };
}

return {
  email,
  body,
  rows,
  someoneIsInSeveralTeams: inSeveralTeams,
  // Coaches and helpers without a current team, so not in the table.
  notInTable: withoutTeam.map((v) => ({ name: `${v.firstName} ${v.lastName}`, role: v.role })),
};
