const compareVersions = (a, b) => {
  const x = a.replace(/^v/i, "").split(".").map((part) => parseInt(part, 10) || 0);
  const y = b.replace(/^v/i, "").split(".").map((part) => parseInt(part, 10) || 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const difference = (x[i] ?? 0) - (y[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
};

const { teams } = await tools.listTeams({});
const teamName = (team) => team.name.trim().toLowerCase();
const exactTeams = teams.filter((team) => ["payments", "payments team", "team payments"].includes(teamName(team)));
const paymentsTeams = exactTeams.length > 0 ? exactTeams : teams.filter((team) => teamName(team).includes("payment"));
if (paymentsTeams.length === 0) {
  return { problem: "No team with 'Payments' in its name", teams: teams.map((team) => team.name) };
}

const serviceLists = await Promise.all(
  paymentsTeams.map(async (team) => {
    const { services } = await tools.listServices({ teamId: team.id });
    return services.map((service) => ({ ...service, teamName: team.name }));
  })
);
const allServices = serviceLists.flat();
const services = allServices.filter((service) => service.lifecycle === "active");

const userNames = new Map();
const nameOf = (userId) => {
  if (!userNames.has(userId)) {
    userNames.set(
      userId,
      tools.getUser({ userId }).then(
        (user) => user.name,
        () => `unknown user (${userId})`
      )
    );
  }
  return userNames.get(userId);
};

const LIMIT = 50;
const newerOnStaging = [];
const neverInProduction = [];
const couldNotCheck = [];

await Promise.all(
  services.map(async (service) => {
    try {
      const [staging, production] = await Promise.all(
        ["staging", "production"].map(async (environment) => {
          const { deployments } = await tools.listDeployments({ serviceId: service.id, environment, limit: LIMIT });
          return deployments;
        })
      );

      // Failed and rolled back deployments leave the version before them live,
      // so the live version is always that of the newest successful deployment.
      const stagingSuccesses = staging.filter((deployment) => deployment.status === "succeeded");
      const onStaging = stagingSuccesses[0];
      const inProduction = production.find((deployment) => deployment.status === "succeeded");

      if ((!onStaging && staging.length >= LIMIT) || (!inProduction && production.length >= LIMIT)) {
        couldNotCheck.push({ service: service.name, reason: `no successful deployment among the last ${LIMIT}` });
        return;
      }
      if (!onStaging) return;
      if (inProduction && compareVersions(onStaging.version, inProduction.version) <= 0) return;

      // The same version may have been deployed to staging more than once, by different people.
      const otherDeployers = new Set();
      for (const deployment of stagingSuccesses) {
        if (deployment.version !== onStaging.version) break;
        if (deployment.deployedBy !== onStaging.deployedBy) otherDeployers.add(deployment.deployedBy);
      }

      const row = {
        service: service.name,
        ...(paymentsTeams.length > 1 ? { team: service.teamName } : {}),
        stagingVersion: onStaging.version,
        productionVersion: inProduction ? inProduction.version : null,
        putOnStagingBy: await nameOf(onStaging.deployedBy),
        putOnStagingAt: onStaging.deployedAt,
      };
      if (otherDeployers.size > 0) {
        row.sameVersionDeployedEarlierBy = await Promise.all([...otherDeployers].map(nameOf));
      }
      (inProduction ? newerOnStaging : neverInProduction).push(row);
    } catch (error) {
      couldNotCheck.push({ service: service.name, reason: error.message });
    }
  })
);

const byService = (a, b) => a.service.localeCompare(b.service);
return {
  teams: paymentsTeams.map((team) => team.name),
  activeServicesChecked: services.length,
  retiredServicesLeftOut: allServices.length - services.length,
  newerOnStaging: newerOnStaging.sort(byService),
  onStagingButNeverInProduction: neverInProduction.sort(byService),
  couldNotCheck: couldNotCheck.sort(byService),
};
