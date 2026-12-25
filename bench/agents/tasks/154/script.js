const FROM = "2026-04-06";
const TO = "2026-09-30";

const toPence = (pounds) => Math.round(pounds * 100);
const money = (pence) => (pence / 100).toFixed(2);
const ukDate = (iso) => iso.slice(0, 10).split("-").reverse().join("/");
const text = (value) => (value ?? "").trim();

async function readIncome() {
  const all = [];
  let page = 1;
  while (page) {
    const result = await tools.listIncome({ from: FROM, to: TO, page });
    all.push(...result.income);
    page = result.nextPage;
  }
  return all;
}

const [income, { declarations }] = await Promise.all([
  readIncome(),
  tools.listGiftAidDeclarations({}),
]);

const declarationsByDonor = new Map();
for (const declaration of declarations) {
  const list = declarationsByDonor.get(declaration.donorId) ?? [];
  list.push(declaration);
  declarationsByDonor.set(declaration.donorId, list);
}
const isCovered = (donorId, date) =>
  (declarationsByDonor.get(donorId) ?? []).some(
    (d) => d.validFrom <= date && (d.validUntil === null || d.validUntil >= date)
  );

const donations = income.filter((i) => i.kind === "donation");
const covered = donations
  .filter((i) => i.donorId !== null && isCovered(i.donorId, i.date))
  .sort((a, b) => a.date.localeCompare(b.date));
const refunded = covered.filter((i) => i.refundedOn !== null);
const eligible = covered.filter((i) => i.refundedOn === null);

// Load each donor once, a few at a time.
const donors = new Map();
const loadErrors = new Map();
const donorIds = [...new Set(eligible.map((i) => i.donorId))];
for (let i = 0; i < donorIds.length; i += 10) {
  await Promise.all(
    donorIds.slice(i, i + 10).map(async (donorId) => {
      try {
        donors.set(donorId, await tools.getDonor({ donorId }));
      } catch (error) {
        loadErrors.set(donorId, error.message);
      }
    })
  );
}

const claimable = [];
const noPostcode = new Map();
const organisations = new Map();
const notLoaded = new Map();

const addTo = (map, donation, details) => {
  const entry = map.get(donation.donorId) ?? { ...details, pence: 0, donations: [] };
  entry.pence += toPence(donation.amount);
  entry.donations.push(`${ukDate(donation.date)}: £${money(toPence(donation.amount))}`);
  map.set(donation.donorId, entry);
};

for (const donation of eligible) {
  const donor = donors.get(donation.donorId);
  if (!donor) {
    addTo(notLoaded, donation, { donorId: donation.donorId, error: loadErrors.get(donation.donorId) });
  } else if (donor.type === "organisation") {
    // Gift Aid only exists for gifts from individuals.
    addTo(organisations, donation, { name: donor.lastName });
  } else if (!text(donor.postcode)) {
    addTo(noPostcode, donation, {
      name: [donor.title, donor.firstName, donor.lastName].map(text).filter(Boolean).join(" "),
      phone: donor.phone,
      email: donor.email,
    });
  } else {
    claimable.push({ donation, donor });
  }
}

const cell = (value) => text(value).replace(/\|/g, "\\|");
const table = [
  "| Date | Title | First name | Surname | House | Postcode | Amount |",
  "|---|---|---|---|---|---|---:|",
  ...claimable.map(({ donation, donor }) => {
    const cells = [
      ukDate(donation.date),
      cell(donor.title),
      cell(donor.firstName),
      cell(donor.lastName),
      cell(donor.house),
      cell(donor.postcode),
      `£${money(toPence(donation.amount))}`,
    ];
    return `| ${cells.join(" | ")} |`;
  }),
].join("\n");

const totalPence = claimable.reduce((sum, { donation }) => sum + toPence(donation.amount), 0);
const summarise = (map) =>
  [...map.values()].map(({ pence, ...rest }) => ({ ...rest, total: `£${money(pence)}` }));

return {
  table,
  donationCount: claimable.length,
  total: `£${money(totalPence)}`,
  giftAid25Percent: `£${money(Math.round(totalPence / 4))}`,
  leftOutNoPostcode: summarise(noPostcode),
  inTableButHouseMissing: [
    ...new Set(
      claimable
        .filter(({ donor }) => !text(donor.house))
        .map(({ donor }) => [donor.firstName, donor.lastName].map(text).filter(Boolean).join(" "))
    ),
  ],
  leftOutOrganisations: summarise(organisations),
  leftOutDonorCouldNotBeLoaded: summarise(notLoaded),
  leftOutRefunded: refunded.map((i) => ({
    date: ukDate(i.date),
    amount: `£${money(toPence(i.amount))}`,
    refundedOn: ukDate(i.refundedOn),
  })),
  donationsWithoutValidDeclaration: donations.length - covered.length,
};
