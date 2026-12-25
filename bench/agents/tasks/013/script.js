const now = Date.parse("2026-11-16T09:10:00Z");
const limit = now + 30 * 24 * 60 * 60 * 1000;

const sites = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listSites({ page });
  for (const site of result.sites) sites.set(site.id, site);
  page = result.nextPage;
}

// All pages are read before anything is renewed, so renewals cannot shift the list. Keyed by id to avoid duplicates.
const certificates = new Map();
page = 1;
while (page !== null) {
  const result = await tools.listCertificates({ page });
  for (const certificate of result.certificates) certificates.set(certificate.id, certificate);
  page = result.nextPage;
}

const manual = [...certificates.values()]
  .filter((c) => !c.autoRenew && sites.get(c.siteId)?.status === "active")
  .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
const due = manual.filter((c) => Date.parse(c.expiresAt) >= now && Date.parse(c.expiresAt) <= limit);
const alreadyExpired = manual.filter((c) => Date.parse(c.expiresAt) < now);

const renewed = [];
const failed = [];
for (const certificate of due) {
  const row = {
    client: sites.get(certificate.siteId).clientName,
    domain: certificate.domain,
    oldExpiry: certificate.expiresAt,
  };
  try {
    const result = await tools.renewCertificate({ certificateId: certificate.id });
    renewed.push({ ...row, newExpiry: result.expiresAt });
  } catch (error) {
    failed.push({ ...row, reason: error.message });
  }
}

return {
  renewed,
  failed,
  // Not renewed: these ran out before today, so they were not part of the request.
  alreadyExpiredNotRenewed: alreadyExpired.map((c) => ({
    client: sites.get(c.siteId).clientName,
    domain: c.domain,
    expiredAt: c.expiresAt,
  })),
};
