const { clients } = await tools.listClients({});
const currentClients = clients.filter((client) => client.status === "active");

const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;

function sumUp(report, leadCampaignIds) {
  const rows = report.rows.filter((row) => leadCampaignIds.has(row.campaignId));
  const costMicros = rows.reduce((sum, row) => sum + row.costMicros, 0);
  const leads = rows.reduce((sum, row) => sum + row.leads, 0);
  return { costMicros, leads };
}

const present = ({ costMicros, leads }) => ({
  spent: round(costMicros / 1e6, 2),
  leads,
  costPerLead: leads > 0 ? round(costMicros / leads / 1e6, 2) : null,
});

const results = await Promise.all(
  currentClients.map(async (client) => {
    const base = {
      client: client.name,
      currency: client.currency,
      contactName: client.contactName,
      contactPhone: client.contactPhone,
    };
    // One client that cannot be read must not cost us the numbers of the others.
    try {
      const [{ campaigns }, novemberReport, octoberReport] = await Promise.all([
        tools.listCampaigns({ clientId: client.id }),
        tools.getMonthlyReport({ clientId: client.id, month: "2026-11" }),
        tools.getMonthlyReport({ clientId: client.id, month: "2026-10" }),
      ]);
      const leadCampaignIds = new Set(campaigns.filter((campaign) => campaign.objective === "leads").map((campaign) => campaign.id));
      if (leadCampaignIds.size === 0) return { ...base, kind: "noLeadCampaigns" };

      const november = sumUp(novemberReport, leadCampaignIds);
      const october = sumUp(octoberReport, leadCampaignIds);

      let changePercent = null;
      let upMoreThan10Percent = false;
      if (november.leads > 0 && october.leads > 0 && october.costMicros > 0) {
        // Compared in whole numbers, so that an increase of exactly 10% does not slip over the limit.
        const novemberSide = november.costMicros * october.leads;
        const octoberSide = october.costMicros * november.leads;
        changePercent = round((novemberSide / octoberSide - 1) * 100, 1);
        upMoreThan10Percent = novemberSide * 10 > octoberSide * 11;
      }

      let remark = null;
      if (november.leads === 0 && november.costMicros > 0) remark = "money spent in November, but no leads at all";
      else if (november.costMicros === 0 && november.leads === 0) remark = "lead campaigns did not run in November";
      else if (october.costMicros === 0 && october.leads === 0) remark = "lead campaigns did not run in October, nothing to compare with";
      else if (october.leads === 0) remark = "no leads in October, so there is no cost per lead to compare with";

      return {
        ...base,
        kind: "ok",
        november: present(november),
        october: present(october),
        changePercent,
        upMoreThan10Percent,
        remark,
      };
    } catch (error) {
      return { ...base, kind: "failed", error: String(error) };
    }
  })
);

const withoutKind = ({ kind, ...rest }) => rest;
const table = results
  .filter((result) => result.kind === "ok")
  .map(withoutKind)
  .sort((a, b) => a.client.localeCompare(b.client));

return {
  table,
  toCall: table
    .filter((row) => row.upMoreThan10Percent)
    .sort((a, b) => b.changePercent - a.changePercent)
    .map((row) => ({
      client: row.client,
      contactName: row.contactName,
      contactPhone: row.contactPhone,
      currency: row.currency,
      octoberCostPerLead: row.october.costPerLead,
      novemberCostPerLead: row.november.costPerLead,
      changePercent: row.changePercent,
    })),
  // No percentage can be worked out for these, but they are worth a call too.
  spentWithoutAnyLeadsInNovember: table
    .filter((row) => row.november.leads === 0 && row.november.spent > 0)
    .map((row) => ({
      client: row.client,
      contactName: row.contactName,
      contactPhone: row.contactPhone,
      currency: row.currency,
      novemberSpent: row.november.spent,
      october: row.october,
    })),
  clientsWithoutLeadCampaigns: results.filter((result) => result.kind === "noLeadCampaigns").map((result) => result.client),
  failed: results.filter((result) => result.kind === "failed").map(withoutKind),
};
