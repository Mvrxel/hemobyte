const CHANNEL = "#infra-ops";

const readAll = async (readPage, key) => {
  const items = [];
  let page = 1;
  while (page !== null) {
    const result = await readPage(page);
    items.push(...result[key]);
    page = result.nextPage;
  }
  return items;
};

const [inventory, hosts, { teams }] = await Promise.all([
  readAll((page) => tools.listInventoryServers({ environment: "production", page }), "servers"),
  readAll((page) => tools.listMonitoredHosts({ page }), "hosts"),
  tools.listTeams({}),
]);

// Monitoring has short and full names in any case, the inventory has short names in lower case.
const shortName = (name) => name.trim().toLowerCase().split(".")[0];

// A server can be in monitoring more than once. One entry with checks on is enough.
const checksOn = new Map();
for (const host of hosts) {
  const name = shortName(host.name);
  checksOn.set(name, checksOn.get(name) === true || host.checksEnabled);
}

const servers = inventory.filter((s) => s.environment === "production" && s.lifecycle === "in_service");
const gaps = servers
  .filter((s) => checksOn.get(shortName(s.hostname)) !== true)
  .map((s) => ({
    hostname: s.hostname,
    teamId: s.teamId,
    problem: checksOn.has(shortName(s.hostname)) ? "checks switched off" : "missing from monitoring",
  }));

const counts = {
  productionServersInService: servers.length,
  monitoredHosts: hosts.length,
  gaps: gaps.length,
  missingFromMonitoring: gaps.filter((g) => g.problem === "missing from monitoring").length,
  checksSwitchedOff: gaps.filter((g) => g.problem === "checks switched off").length,
};

if (servers.length === 0 || hosts.length === 0) {
  return { posted: false, reason: "Inventory or monitoring returned no entries, so the comparison means nothing", counts };
}
if (gaps.length === 0) {
  return { posted: false, reason: "No gaps found, so there was no list to post", counts };
}

const teamById = new Map(teams.map((t) => [t.id, t]));
const groupsByTeam = new Map();
for (const gap of gaps) {
  const team = teamById.get(gap.teamId) ?? null;
  const key = team ? team.id : null;
  if (!groupsByTeam.has(key)) {
    groupsByTeam.set(key, { team: team ? team.name : null, lead: team ? team.leadName : null, servers: [] });
  }
  groupsByTeam.get(key).servers.push({ hostname: gap.hostname, problem: gap.problem });
}
const groups = [...groupsByTeam.values()].sort((a, b) =>
  a.team === null ? 1 : b.team === null ? -1 : a.team.localeCompare(b.team),
);
groups.forEach((g) => g.servers.sort((a, b) => a.hostname.localeCompare(b.hostname)));

const text = [
  "Production servers in service without active monitoring (inventory compared with monitoring, 17 March 2026)",
  `${counts.gaps} of ${counts.productionServersInService} servers: ${counts.missingFromMonitoring} missing from monitoring, ${counts.checksSwitchedOff} with checks switched off`,
  ...groups.flatMap((g) => [
    "",
    g.team === null ? "No team in the inventory" : `${g.team} (team lead: ${g.lead})`,
    ...g.servers.map((s) => `- ${s.hostname}: ${s.problem}`),
  ]),
].join("\n");

let post;
try {
  const { messageId, channel } = await tools.postMessage({ channel: CHANNEL, text });
  post = { posted: true, messageId, channel };
} catch (error) {
  post = { posted: false, reason: `Posting failed: ${error?.message ?? error}` };
}

return { ...post, counts, groups, text };
