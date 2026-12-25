interface Domain {
  id: string;
  /** Such as "example.org". */
  name: string;
  /** ISO date of the next yearly renewal. */
  renewsOn: string;
  /** false: the domain is registered here, but its DNS is kept at another company. */
  dnsHostedHere: boolean;
}

interface DnsRecord {
  id: string;
  /** Full host name, such as "www.example.org", or the domain itself. */
  name: string;
  type: "A" | "AAAA" | "CNAME" | "MX" | "TXT";
  /**
   * A and AAAA: one IP address. CNAME and MX: a host name.
   * TXT: free text; SPF is a TXT record such as "v=spf1 ip4:192.0.2.1 mx -all".
   */
  value: string;
  /** Only for MX, otherwise null. */
  priority: number | null;
  ttlSeconds: number;
}

declare const tools: {
  /** Lists all domains in the account. */
  listDomains(input: {}): Promise<{ domains: Domain[] }>;

  /** Gets all DNS records of one domain. Fails with an error if the DNS of the domain is not hosted here. */
  getDnsRecords(input: { domainId: string }): Promise<{ domain: string; records: DnsRecord[] }>;
};
