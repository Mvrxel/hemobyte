interface Campaign {
  id: string;
  name: string;
  status: "planned" | "running" | "finished" | "cancelled";
  /** Local time on the clock in each country shop, without an offset, for example "2026-11-27T00:00". */
  startsAtLocal: string;
  /** Local time in each country shop, like `startsAtLocal`. */
  endsAtLocal: string;
  discountPercent: number;
  /** The country shops that take part. */
  shopIds: string[];
}

interface CountryShop {
  id: string;
  country: string;
  domain: string;
  currency: string;
  /** Name of the time zone from the IANA time zone database, for example "Europe/Paris". */
  timeZone: string;
  status: "live" | "paused";
  contact: { name: string; email: string };
}

declare const tools: {
  /** Lists the sales campaigns of one calendar year, in order of their start. */
  listCampaigns(input: { year: number }): Promise<Campaign[]>;

  /** Lists all country shops of the company. */
  listCountryShops(input: {}): Promise<CountryShop[]>;
};
