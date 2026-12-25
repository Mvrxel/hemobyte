const rebootAt = "2026-11-18T22:00:00Z";

const [{ hosts }, { services }, { instances }] = await Promise.all([
  tools.listHosts({}),
  tools.listServices({}),
  tools.listInstances({}),
]);

// Retired hosts are switched off, so nothing can run on them, neither in rack B nor elsewhere.
const activeHosts = new Map(hosts.filter((host) => host.status === "active").map((host) => [host.id, host]));
const serviceById = new Map(services.map((service) => [service.id, service]));

const usage = new Map();
for (const instance of instances) {
  const host = activeHosts.get(instance.hostId);
  if (instance.state !== "running" || !host) continue;
  if (!usage.has(instance.serviceId)) usage.set(instance.serviceId, { rackBHosts: [], runningElsewhere: 0 });
  const entry = usage.get(instance.serviceId);
  if (host.rack === "B") entry.rackBHosts.push(host.name);
  else entry.runningElsewhere += 1;
}

const affected = [...usage]
  .filter(([, entry]) => entry.rackBHosts.length > 0)
  .map(([serviceId, entry]) => ({ serviceId, service: serviceById.get(serviceId), ...entry }));

const teamIds = [...new Set(affected.map(({ service }) => service?.teamId).filter(Boolean))];
const onCallByTeam = new Map(
  await Promise.all(
    teamIds.map(async (teamId) => {
      try {
        return [teamId, await tools.getOnCall({ teamId, at: rebootAt })];
      } catch (error) {
        return [teamId, { teamName: teamId, shift: null, error: error.message }];
      }
    })
  )
);

const describeOnCall = (onCall) => {
  if (!onCall) return "no owning team entered";
  if (onCall.error) return `lookup failed: ${onCall.error}`;
  if (!onCall.shift) return "nobody on call";
  const { person, until } = onCall.shift;
  return { name: person.name, email: person.email, phone: person.phone, shiftUntil: until };
};

const rows = affected
  .map(({ serviceId, service, rackBHosts, runningElsewhere }) => {
    const onCall = service?.teamId ? onCallByTeam.get(service.teamId) : null;
    return {
      service: service?.name ?? `${serviceId} (not in the service catalogue)`,
      completelyDown: runningElsewhere === 0,
      tier: service?.tier ?? null,
      team: onCall?.teamName ?? null,
      onCall: describeOnCall(onCall),
      runningInRackB: rackBHosts.length,
      runningElsewhere,
      rackBHosts: [...new Set(rackBHosts)].sort(),
    };
  })
  .sort(
    (a, b) =>
      Number(b.completelyDown) - Number(a.completelyDown) ||
      (a.tier ?? 9) - (b.tier ?? 9) ||
      a.service.localeCompare(b.service)
  );

return {
  rebootAt,
  hostsToReboot: [...activeHosts.values()].filter((host) => host.rack === "B").map((host) => host.name),
  completelyDownCount: rows.filter((row) => row.completelyDown).length,
  services: rows,
};
