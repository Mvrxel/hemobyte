const { accounts } = await tools.listAdAccounts({});
const activeAccounts = accounts.filter((a) => a.status === "active");

const rejectedAds = [];
const couldNotBeRead = [];
let campaignsChecked = 0;

await Promise.all(
  activeAccounts.map(async (account) => {
    let campaigns;
    try {
      ({ campaigns } = await tools.listCampaigns({ accountId: account.id }));
    } catch (error) {
      couldNotBeRead.push({ country: account.country, account: account.name, error: error.message });
      return;
    }

    await Promise.all(
      campaigns
        .filter((c) => c.status === "enabled")
        .map(async (campaign) => {
          let ads;
          try {
            ({ ads } = await tools.listAds({ campaignId: campaign.id }));
          } catch (error) {
            couldNotBeRead.push({
              country: account.country,
              account: account.name,
              campaign: campaign.name,
              error: error.message,
            });
            return;
          }
          campaignsChecked += 1;

          for (const ad of ads) {
            if (ad.status !== "enabled" || ad.review !== "disapproved") continue;
            rejectedAds.push({
              country: account.country,
              account: account.name,
              campaign: campaign.name,
              headline: ad.headline,
              reasons:
                ad.policyFindings.length > 0
                  ? ad.policyFindings.map((f) => `${f.topic}: ${f.explanation}`)
                  : ["No reason given by the ad network"],
              finalUrl: ad.finalUrl,
            });
          }
        }),
    );
  }),
);

rejectedAds.sort(
  (a, b) =>
    a.country.localeCompare(b.country) ||
    a.account.localeCompare(b.account) ||
    a.campaign.localeCompare(b.campaign) ||
    a.headline.localeCompare(b.headline),
);

const perCountry = {};
for (const account of activeAccounts) perCountry[account.country] ??= 0;
for (const ad of rejectedAds) perCountry[ad.country] += 1;

return {
  total: rejectedAds.length,
  perCountry,
  rejectedAds,
  campaignsChecked,
  couldNotBeRead,
  closedAccountsSkipped: accounts
    .filter((a) => a.status === "closed")
    .map((a) => ({ country: a.country, account: a.name })),
};
