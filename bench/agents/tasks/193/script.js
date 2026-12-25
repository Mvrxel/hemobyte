// Finds exactly one person by first and last name. Similar names (Thielemann) do not count.
async function findPerson(firstName, lastName) {
  const { members } = await tools.findMembers({ search: lastName });
  const nameWords = (m) => m.name.toLowerCase().split(/[\s,()]+/).filter(Boolean);
  const matches = members.filter((m) => {
    const parts = nameWords(m);
    return parts.includes(firstName.toLowerCase()) && parts.includes(lastName.toLowerCase());
  });
  const exact = matches.filter((m) => nameWords(m).length === 2);
  const person = exact.length === 1 ? exact[0] : matches.length === 1 ? matches[0] : null;
  const brief = (m) => ({ name: m.name, email: m.email, jobTitle: m.jobTitle, lastSeenAt: m.lastSeenAt });
  return { person, others: (matches.length > 0 ? matches : members).filter((m) => m !== person).map(brief) };
}

const [jonasSearch, petraSearch, { services }] = await Promise.all([
  findPerson("Jonas", "Thiele"),
  findPerson("Petra", "Sandell"),
  tools.listServices({}),
]);

const jonas = jonasSearch.person;
const petra = petraSearch.person;
if (!jonas) {
  return { nothingChanged: true, reason: "Could not find exactly one Jonas Thiele in the team.", candidates: jonasSearch.others };
}

const serviceName = new Map(services.map((s) => [s.id, s.name]));
const removedFrom = [];
const petraMadeOwner = [];
const failed = [];

for (const service of services) {
  const access = service.members.find((m) => m.memberId === jonas.id);
  if (!access) continue;

  const otherOwners = service.members.filter((m) => m.role === "owner" && m.memberId !== jonas.id);
  if (access.role === "owner" && otherOwners.length === 0) {
    if (!petra) {
      failed.push({ service: service.name, problem: "Jonas is the only owner and Petra Sandell could not be identified, so he still has access." });
      continue;
    }
    try {
      await tools.setRole({ serviceId: service.id, memberId: petra.id, role: "owner" });
      const before = service.members.find((m) => m.memberId === petra.id)?.role ?? "no access";
      petraMadeOwner.push({ service: service.name, kind: service.kind, before });
    } catch (error) {
      failed.push({ service: service.name, problem: `Petra could not be made owner, so Jonas was not removed: ${error.message}` });
      continue;
    }
  }

  try {
    await tools.removeMember({ serviceId: service.id, memberId: jonas.id });
    removedFrom.push({ service: service.name, kind: service.kind, hisRole: access.role });
  } catch (error) {
    failed.push({ service: service.name, problem: `Jonas could not be removed: ${error.message}` });
  }
}

let revokedTokens = [];
try {
  const { revoked } = await tools.revokeTokens({ memberId: jonas.id });
  revokedTokens = revoked.map((t) => ({
    name: t.name,
    service: serviceName.get(t.serviceId) ?? t.serviceId,
    lastUsedAt: t.lastUsedAt,
  }));
} catch (error) {
  failed.push({ service: null, problem: `His API tokens could not be revoked: ${error.message}` });
}

// Check what he can still get into. A failure here must not hide what was changed above.
const stillHasAccessTo = await tools
  .listServices({ memberId: jonas.id })
  .then((result) => result.services.map((s) => s.name))
  .catch((error) => `could not be checked: ${error.message}`);

return {
  person: { name: jonas.name, email: jonas.email },
  newOwner: petra ? { name: petra.name, email: petra.email } : null,
  petraMadeOwner,
  removedFrom,
  revokedTokens,
  failed,
  stillHasAccessTo,
  ...(jonasSearch.others.length > 0 ? { otherPeopleWithSimilarName: jonasSearch.others } : {}),
  ...(petra ? {} : { petraCandidates: petraSearch.others }),
};
