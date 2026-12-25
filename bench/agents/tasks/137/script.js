const [october, november] = await Promise.all([
  tools.exportComplaints({ from: "2026-10-01", to: "2026-10-31" }),
  tools.exportComplaints({ from: "2026-11-01", to: "2026-11-30" }),
]);

const categories = [
  "punctuality",
  "driver_behaviour",
  "overcrowding",
  "tickets_and_fares",
  "cleanliness",
  "accessibility",
  "passenger_information",
];

// A repeat points to the first complaint, which is the one that counts, in the month in which it arrived.
const firstComplaints = (complaints) => complaints.filter((complaint) => complaint.duplicateOf === null);
const octoberFirst = firstComplaints(october.complaints);
const novemberFirst = firstComplaints(november.complaints);

const compare = (octoberCount, novemberCount) => ({
  october: octoberCount,
  november: novemberCount,
  change: novemberCount - octoberCount,
  changePercent: octoberCount > 0 ? Math.round(((novemberCount - octoberCount) / octoberCount) * 100) : null,
});

const table = categories
  .map((category) => ({
    category,
    ...compare(
      octoberFirst.filter((complaint) => complaint.category === category).length,
      novemberFirst.filter((complaint) => complaint.category === category).length
    ),
  }))
  .sort((a, b) => b.november - a.november || b.october - a.october);

const biggestRise = Math.max(...table.map((row) => row.change));

return {
  table,
  total: compare(octoberFirst.length, novemberFirst.length),
  // More than one entry means a tie; empty means that no category went up.
  wentUpTheMost: biggestRise > 0 ? table.filter((row) => row.change === biggestRise) : [],
  repeatsLeftOut: {
    october: october.complaints.length - octoberFirst.length,
    november: november.complaints.length - novemberFirst.length,
  },
};
