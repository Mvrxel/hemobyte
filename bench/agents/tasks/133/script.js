const DOMAIN = "cantabile-leeds.org.uk";
const TODAY = "2026-05-20";

const { websites } = await tools.listWebsites({});
const website = websites.find((site) => site.domain.trim().toLowerCase().replace(/^www\./, "") === DOMAIN);
if (!website) {
  return { problem: `${DOMAIN} is not in the hosting account.`, domains: websites.map((site) => site.domain) };
}

const show = (backup) => ({
  id: backup.id,
  kind: backup.kind,
  startedAtUtc: backup.startedAt,
  status: backup.status,
  sizeMb: backup.sizeMb,
  sizeGb: backup.sizeMb === null ? null : (backup.sizeMb / 1000).toFixed(2),
  note: backup.note,
});

// Newest first, so the first match is the last complete backup from before today.
let lastComplete = null;
const newerBackups = [];
let page = 1;
while (page !== null && !lastComplete) {
  const result = await tools.listBackups({ websiteId: website.id, page });
  for (const backup of result.backups) {
    if (backup.status === "complete" && backup.startedAt.slice(0, 10) < TODAY) {
      lastComplete = backup;
      break;
    }
    newerBackups.push(backup);
  }
  page = result.nextPage;
}

return {
  website: { name: website.name, domain: website.domain },
  lastCompleteBackupBeforeToday: lastComplete ? show(lastComplete) : null,
  newerBackupsNotUsedCount: newerBackups.length,
  newerBackupsNotUsed: newerBackups.slice(0, 30).map(show),
};
