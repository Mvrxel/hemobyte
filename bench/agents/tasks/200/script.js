const [campaigns, shops] = await Promise.all([
  tools.listCampaigns({ year: 2026 }),
  tools.listCountryShops({}),
]);

const upcoming = campaigns.filter((c) => c.status === "planned" || c.status === "running");
const spring = upcoming.filter((c) => /spring/i.test(c.name));
const springSales = spring.filter((c) => /sale/i.test(c.name));
const matches = springSales.length > 0 ? springSales : spring;

if (matches.length === 0) {
  return {
    error: "No planned or running campaign in 2026 has \"spring\" in its name.",
    campaigns: campaigns.map((c) => ({ name: c.name, status: c.status, startsAtLocal: c.startsAtLocal })),
  };
}

// Difference between the clock in a time zone and UTC at a given moment, in milliseconds.
const offsetAt = (ms, timeZone) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, Number(p.value)])
  );
  return (
    Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - ms
  );
};

const localToUtc = (local, timeZone) => {
  const wallClock = Date.parse(`${local}Z`);
  // The second pass corrects the offset when the clocks change around that moment.
  const estimate = wallClock - offsetAt(wallClock, timeZone);
  return wallClock - offsetAt(estimate, timeZone);
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Amsterdam",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Amsterdam",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
});

return {
  campaigns: matches.map((campaign) => ({
    name: campaign.name,
    status: campaign.status,
    opensAtLocalTimeInEachShop: campaign.startsAtLocal,
    openingsInEindhovenTime: shops
      .filter((s) => campaign.shopIds.includes(s.id))
      .map((shop) => ({ shop, opensAt: localToUtc(campaign.startsAtLocal, shop.timeZone) }))
      .sort((a, b) => a.opensAt - b.opensAt || a.shop.country.localeCompare(b.shop.country))
      .map(({ shop, opensAt }) => ({
        country: shop.country,
        date: dateFormat.format(new Date(opensAt)),
        time: timeFormat.format(new Date(opensAt)),
        shopStatus: shop.status,
      })),
  })),
};
