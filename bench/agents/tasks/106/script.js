const REQUIRED = [4, 10, 0];

// true or false, or null if the version cannot be read
function isRecentEnough(version) {
  const match = version.trim().match(/^v?(\d+)\.(\d+)(?:\.(\d+))?(-)?/i);
  if (!match) return null;
  const parts = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  for (let i = 0; i < REQUIRED.length; i++) {
    if (parts[i] !== REQUIRED[i]) return parts[i] > REQUIRED[i];
  }
  return !match[4]; // a pre-release such as 4.10.0-rc.1 comes before 4.10.0
}

const { packages } = await tools.searchPackages({ query: "auth-client" });
let matching = packages.filter((pkg) => pkg.name.trim().toLowerCase().split(/[/:]/).at(-1) === "auth-client");
if (matching.length === 0) {
  // The registry name may carry the company name in front, such as "acme-auth-client".
  const prefixed = packages.filter((pkg) => /[^a-z0-9]auth-client$/i.test(pkg.name.trim()));
  if (prefixed.length === 1) matching = prefixed;
}
if (matching.length === 0) {
  return {
    problem: "No package could be identified as auth-client",
    found: packages.map(({ name, description, latestVersion, ownerTeam }) => ({ name, description, latestVersion, ownerTeam })),
  };
}

async function report(pkg) {
  const entries = new Map();
  for (let page = 1; page !== null; ) {
    const result = await tools.listDependents({ packageId: pkg.id, page });
    for (const entry of result.dependents) entries.set(`${entry.repository}\n${entry.manifestPath}`, entry);
    page = result.nextPage;
  }

  // One entry per manifest: a repository is only there when all of its manifests are.
  const repositories = new Map();
  const archived = new Set();
  for (const entry of entries.values()) {
    if (entry.archived) {
      archived.add(entry.repository);
      continue;
    }
    if (!repositories.has(entry.repository)) {
      repositories.set(entry.repository, { repository: entry.repository, team: null, outdated: [], unreadable: [] });
    }
    const repository = repositories.get(entry.repository);
    repository.team ??= entry.team;
    const manifest = `${entry.manifestPath}: ${entry.version}`;
    const recentEnough = isRecentEnough(entry.version);
    if (recentEnough === null) repository.unreadable.push(manifest);
    else if (!recentEnough) repository.outdated.push(manifest);
  }

  const all = [...repositories.values()];
  const outdated = all.filter((repository) => repository.outdated.length > 0);
  const teams = new Map();
  for (const { repository, team, outdated: manifests } of outdated) {
    if (!teams.has(team)) teams.set(team, []);
    teams.get(team).push({ repository, outdatedManifests: manifests });
  }

  return {
    package: pkg.name,
    latestVersion: pkg.latestVersion,
    repositoriesInUse: all.length,
    repositoriesNotThereYet: outdated.length,
    teamsToChase: [...teams]
      .filter(([team]) => team !== null)
      .map(([team, list]) => ({ team, count: list.length, repositories: list }))
      .sort((a, b) => b.count - a.count || a.team.localeCompare(b.team)),
    notThereYetWithoutTeam: teams.get(null) ?? [],
    versionNotReadable: all
      .filter((repository) => repository.unreadable.length > 0)
      .map(({ repository, team, unreadable }) => ({ repository, team, manifests: unreadable })),
    archivedRepositoriesLeftOut: archived.size,
  };
}

const reports = [];
for (const pkg of matching) reports.push(await report(pkg));
return reports.length === 1 ? reports[0] : { note: "Several packages are called auth-client", reports };
