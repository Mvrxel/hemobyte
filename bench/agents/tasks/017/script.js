const jobId = "W-20418";

async function getZoneSupplyPoints(zoneId) {
  const points = [];
  let page = null;
  do {
    const result = await tools.listSupplyPoints(page ? { zoneId, page } : { zoneId });
    points.push(...result.supplyPoints);
    page = result.nextPage;
  } while (page);
  return points;
}

const job = await tools.getWorksJob({ jobId });

const [zonePoints, { entries }, { contacts }] = await Promise.all([
  Promise.all([...new Set(job.zoneIds)].map(getZoneSupplyPoints)),
  tools.getPriorityRegister({}),
  tools.listCustomerContacts({ jobId }),
]);

const activeEntries = new Map(
  entries.filter((entry) => entry.status === "active").map((entry) => [entry.accountId, entry])
);

// One account can have several supply points in the affected zones.
const pointsByAccount = new Map();
for (const point of zonePoints.flat()) {
  if (point.status !== "connected" || !activeEntries.has(point.accountId)) continue;
  if (!pointsByAccount.has(point.accountId)) pointsByAccount.set(point.accountId, []);
  pointsByAccount.get(point.accountId).push(point);
}

const accountIds = [...pointsByAccount.keys()];
const batches = [];
for (let i = 0; i < accountIds.length; i += 20) batches.push(accountIds.slice(i, i + 20));
const accounts = (
  await Promise.all(batches.map((ids) => tools.getAccounts({ accountIds: ids })))
).flatMap((result) => result.accounts);

const contactsByAccount = new Map();
for (const contact of contacts) {
  if (!contactsByAccount.has(contact.accountId)) contactsByAccount.set(contact.accountId, []);
  contactsByAccount.get(contact.accountId).push(contact);
}

const reasonLabels = {
  medical_equipment: "medical equipment",
  medical_condition: "medical condition",
  infant_under_1: "infant under 1",
  mobility: "mobility",
  over_75: "over 75",
};

const callList = accounts
  .map((account) => {
    const entry = activeEntries.get(account.id);
    const earlierContacts = contactsByAccount.get(account.id) ?? [];
    return {
      name: account.name,
      addresses: pointsByAccount
        .get(account.id)
        .map((p) => `${p.address}, ${p.postcode}${p.type === "business" ? " (business)" : ""}`),
      contact: account.phone || account.email || "no phone or email on file",
      medical: entry.reason.startsWith("medical_"),
      reason: reasonLabels[entry.reason] ?? entry.reason,
      detail: entry.detail,
      alreadyContactedUs: earlierContacts.length > 0,
      contacts: earlierContacts.map((c) => ({
        receivedAt: c.receivedAt,
        channel: c.channel,
        summary: c.summary,
      })),
    };
  })
  .sort((a, b) => Number(b.medical) - Number(a.medical) || a.name.localeCompare(b.name));

return {
  job: {
    id: job.id,
    title: job.title,
    status: job.status,
    startsAt: job.startsAt,
    endsAt: job.endsAt,
    zoneIds: job.zoneIds,
  },
  counts: {
    total: callList.length,
    medical: callList.filter((row) => row.medical).length,
    alreadyContactedUs: callList.filter((row) => row.alreadyContactedUs).length,
  },
  callList,
};
