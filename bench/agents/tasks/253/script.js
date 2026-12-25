const oldAddress = "198.51.100.23";

const { domains } = await tools.listDomains({});
const hostedHere = domains.filter((d) => d.dnsHostedHere);
const hostedElsewhere = domains.filter((d) => !d.dnsHostedHere);

const results = await Promise.all(
  hostedHere.map(async (domain) => {
    try {
      const { records } = await tools.getDnsRecords({ domainId: domain.id });
      return { domain: domain.name, records };
    } catch (error) {
      return { domain: domain.name, records: [], error: String((error && error.message) || error) };
    }
  })
);

// The address itself, but not a longer one such as 198.51.100.230.
const addressPattern = new RegExp(`(?<![\\d.])${oldAddress.replace(/\./g, "\\.")}(?!\\.?\\d)`);

const toNumber = (ip) => ip.split(".").reduce((total, part) => total * 256 + Number(part), 0);

// SPF can also allow the old address through a range, such as ip4:198.51.100.0/24.
const coveringRanges = (text) =>
  [...text.matchAll(/ip4:(\d+\.\d+\.\d+\.\d+)\/(\d+)/gi)]
    .filter(([, ip, prefix]) => {
      const size = 2 ** (32 - Number(prefix));
      return Math.floor(toNumber(ip) / size) === Math.floor(toNumber(oldAddress) / size);
    })
    .map(([range]) => range);

const recordsWithOldAddress = [];
const spfRangesThatIncludeIt = [];
for (const { domain, records } of results) {
  for (const record of records) {
    // Long TXT values can be split into several quoted strings.
    const text = record.type === "TXT" ? record.value.replace(/"\s*"/g, "") : record.value;
    const found = { domain, name: record.name, type: record.type, value: record.value, ttlSeconds: record.ttlSeconds };
    if (addressPattern.test(text)) {
      recordsWithOldAddress.push({ ...found, isSpf: record.type === "TXT" && /v=spf1/i.test(text) });
    } else if (record.type === "TXT") {
      const ranges = coveringRanges(text);
      if (ranges.length > 0) spfRangesThatIncludeIt.push({ ...found, ranges });
    }
  }
}

const failed = results.filter((r) => r.error);

return {
  recordsWithOldAddress,
  spfRangesThatIncludeIt,
  domainsChecked: results.filter((r) => !r.error).map((r) => r.domain),
  domainsThatCouldNotBeRead: failed.map((r) => ({ domain: r.domain, error: r.error })),
  domainsWithDnsElsewhere: hostedElsewhere.map((d) => d.name),
};
