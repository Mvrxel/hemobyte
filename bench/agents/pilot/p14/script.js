const TYPE = "liability_insurance";
const TODAY = "2026-12-14";
const MUST_BE_VALID_AFTER = "2027-01-31";
const DUE_DATE = "2027-01-15";

const readAllPages = async (readPage, key) => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await readPage(page);
    all.push(...result[key]);
    page = result.nextPage;
  }
  return all;
};

const [suppliers, documents, { requests: openRequests }] = await Promise.all([
  readAllPages((page) => tools.listSuppliers({ status: "active", page }), "suppliers"),
  readAllPages((page) => tools.listDocuments({ type: TYPE, page }), "documents"),
  tools.listDocumentRequests({ type: TYPE, status: "open" }),
]);

// Earlier certificates stay on file after a renewal, so the one that is valid longest counts.
const NO_END = "9999-12-31";
const validUntilBySupplier = new Map();
for (const document of documents) {
  const validUntil = document.validUntil ?? NO_END;
  const best = validUntilBySupplier.get(document.supplierId);
  if (best === undefined || validUntil > best) validUntilBySupplier.set(document.supplierId, validUntil);
}

const reasonFor = (supplier) => {
  const validUntil = validUntilBySupplier.get(supplier.id);
  if (validUntil === undefined) return "no certificate on file";
  if (validUntil < TODAY) return `expired on ${validUntil}`;
  if (validUntil <= MUST_BE_VALID_AFTER) return `runs out on ${validUntil}`;
  return null;
};

const hasOpenRequest = new Set(openRequests.map((request) => request.supplierId));
const needCertificate = suppliers
  .map((supplier) => ({ supplier, reason: reasonFor(supplier) }))
  .filter(({ reason }) => reason !== null);

const skipped = needCertificate.filter(({ supplier }) => hasOpenRequest.has(supplier.id));
const remaining = needCertificate.filter(({ supplier }) => !hasOpenRequest.has(supplier.id));
const hasEmail = ({ supplier }) => Boolean(supplier.contactEmail?.trim());
const toAsk = remaining.filter(hasEmail);
const toPhone = remaining.filter((entry) => !hasEmail(entry));

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Only the temporary error is safe to repeat: nothing was created or sent then.
const requestCertificate = async (supplierId) => {
  const maxAttempts = 6;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.createDocumentRequest({ supplierId, type: TYPE, dueDate: DUE_DATE });
    } catch (error) {
      if (attempt === maxAttempts || !/temporarily unavailable/i.test(error.message)) throw error;
      await wait(500 * 2 ** (attempt - 1));
    }
  }
};

const asked = [];
const failed = [];
for (const { supplier, reason } of toAsk) {
  const row = { supplier: supplier.name, contact: supplier.contactName, email: supplier.contactEmail, reason };
  try {
    await requestCertificate(supplier.id);
    asked.push(row);
  } catch (error) {
    failed.push({ ...row, phone: supplier.phone, error: error.message });
  }
}

return {
  dueDate: DUE_DATE,
  activeSuppliersChecked: suppliers.length,
  asked,
  chaseByPhone: toPhone.map(({ supplier, reason }) => ({
    supplier: supplier.name,
    contact: supplier.contactName,
    phone: supplier.phone,
    reason,
  })),
  requestFailed: failed,
  skippedBecauseOfOpenRequest: skipped.map(({ supplier, reason }) => ({ supplier: supplier.name, reason })),
};
