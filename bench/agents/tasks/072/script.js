const [{ timeZone }, { campaigns }] = await Promise.all([
  tools.getAccount({}),
  tools.listCampaigns({ status: "sent" }),
]);

const lastSix = campaigns
  .filter((c) => c.status === "sent" && c.sendAt)
  .sort((a, b) => Date.parse(b.sendAt) - Date.parse(a.sendAt))
  .slice(0, 6);

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" });
const localHour = (time) =>
  Number(hourFormat.formatToParts(new Date(time)).find((part) => part.type === "hour").value) % 24;

const newsletters = await Promise.all(
  lastSix.map(async (campaign) => {
    const firstOpens = new Map(); // contactId -> time of the first open
    let page = 1;
    while (page) {
      const { opens, nextPage } = await tools.listOpens({ campaignId: campaign.id, page });
      for (const open of opens) {
        const time = Date.parse(open.openedAt);
        const earliest = firstOpens.get(open.contactId);
        if (earliest === undefined || time < earliest) firstOpens.set(open.contactId, time);
      }
      page = nextPage;
    }
    return { campaign, firstOpens: [...firstOpens.values()] };
  }),
);

const counts = new Array(24).fill(0);
for (const { firstOpens } of newsletters) {
  for (const time of firstOpens) counts[localHour(time)] += 1;
}

const total = counts.reduce((sum, count) => sum + count, 0);
const pad = (hour) => String(hour).padStart(2, "0");
const hoursByOpens = counts
  .map((opens, hour) => ({
    hour: `${pad(hour)}:00-${pad(hour)}:59`,
    opens,
    percent: total ? Math.round((opens / total) * 1000) / 10 : 0,
  }))
  .filter((entry) => entry.opens > 0)
  .sort((a, b) => b.opens - a.opens);

return {
  timeZone,
  newsletters: newsletters.map(({ campaign, firstOpens }) => ({
    name: campaign.name,
    subject: campaign.subject,
    sentAtUtc: campaign.sendAt,
    recipients: campaign.recipients,
    peopleWhoOpened: firstOpens.length,
  })),
  totalFirstOpens: total,
  // Most opens first, so ties for first or second place are visible.
  hoursByOpens,
};
