const PROJECT = "P-2026-118";
const DUE = "2026-10-14"; // 30 days from 14 September 2026

const [{ institutions }, { participants }, { bills }] = await Promise.all([
  tools.listInstitutions({}),
  tools.listProjectParticipants({ projectId: PROJECT }),
  tools.listProjectBills({ projectId: PROJECT }),
]);

const attended = participants.filter((p) => p.status === "attended");
const attendedFrom = new Set(attended.map((p) => p.institutionId));

const findPartner = (label, pattern) => {
  let found = institutions.filter((i) => !i.isOwn && pattern.test(`${i.name} ${i.city}`));
  if (found.length > 1) found = found.filter((i) => attendedFrom.has(i.id));
  if (found.length !== 1) {
    throw new Error(`Expected exactly one university for ${label}, found ${found.length}. No invoice was drafted.`);
  }
  return found[0];
};
const own = institutions.find((i) => i.isOwn);
if (!own) throw new Error("Our own university is not in the list. No invoice was drafted.");
const ljubljana = findPartner("Ljubljana", /ljubljan|laibach/i);
const padua = findPartner("Padua", /padua|padova|patavin/i);

const cents = (euros) => Math.round(euros * 100);
const sum = (list, value) => list.reduce((total, x) => total + value(x), 0);

const paidBills = bills.filter((b) => b.status !== "void");
const hostelCents = sum(paidBills.filter((b) => b.category === "hostel"), (b) => cents(b.gross));
const otherCents = sum(paidBills.filter((b) => b.category !== "hostel"), (b) => cents(b.gross));
const totalCents = hostelCents + otherCents;

const shares = [own, ljubljana, padua].map((institution) => {
  const people = attended.filter((p) => p.institutionId === institution.id);
  return { institution, people: people.length, nights: sum(people, (p) => p.nights) };
});
const totalPeople = sum(shares, (s) => s.people);
const totalNights = sum(shares, (s) => s.nights);
if (!totalPeople || (hostelCents !== 0 && !totalNights)) {
  throw new Error("No participants or no hostel nights are recorded, so the costs can't be split. No invoice was drafted.");
}

const nightsBase = totalNights || 1;
const [ownShare, ...partnerShares] = shares;
for (const s of partnerShares) {
  s.cents = Math.round(
    (hostelCents * s.nights * totalPeople + otherCents * s.people * nightsBase) / (nightsBase * totalPeople)
  );
}
ownShare.cents = totalCents - sum(partnerShares, (s) => s.cents);

const invoices = [];
for (const s of partnerShares) {
  const entry = { institution: s.institution.name, amount: s.cents / 100, dueDate: DUE };
  if (s.cents <= 0) {
    entry.error = "Not drafted: the share is not above zero.";
  } else {
    try {
      const result = await tools.createDraftInvoice({
        institutionId: s.institution.id,
        projectId: PROJECT,
        description:
          `Trieste summer school 2026 (${PROJECT}): share of the costs including VAT. ` +
          `Hostel: ${s.nights} of ${totalNights} nights; all other costs: ${s.people} of ${totalPeople} people.`,
        amount: s.cents / 100,
        dueDate: DUE,
      });
      entry.invoiceId = result.invoiceId;
      entry.status = result.status;
    } catch (e) {
      entry.error = String(e && e.message);
    }
  }
  invoices.push(entry);
}

const known = new Set(shares.map((s) => s.institution.id));
return {
  costs: { hostel: hostelCents / 100, everythingElse: otherCents / 100, total: totalCents / 100 },
  shares: shares.map((s) => ({
    institution: s.institution.name,
    people: s.people,
    nights: s.nights,
    amount: s.cents / 100,
  })),
  leftForUs: ownShare.cents / 100,
  invoices,
  creditNotesIncluded: paidBills
    .filter((b) => b.gross < 0)
    .map((b) => ({ supplier: b.supplier, description: b.description, gross: b.gross })),
  voidBillsLeftOut: bills
    .filter((b) => b.status === "void")
    .map((b) => ({ supplier: b.supplier, description: b.description, gross: b.gross })),
  withdrawnPeopleLeftOut: participants.length - attended.length,
  // People from a fourth institution are not in the split, so the three universities carry their costs.
  peopleFromOtherInstitutions: attended
    .filter((p) => !known.has(p.institutionId))
    .map((p) => ({
      name: p.name,
      institution: (institutions.find((i) => i.id === p.institutionId) || {}).name || p.institutionId,
      nights: p.nights,
    })),
};
