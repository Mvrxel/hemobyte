interface Site {
  id: string;
  /** Main domain, without "www". */
  domain: string;
  clientName: string;
  /** "cancelled": the client has ended the contract, the site is only kept as an archive. */
  status: "active" | "cancelled";
  plan: "basic" | "plus";
}

interface Certificate {
  id: string;
  siteId: string;
  domain: string;
  /** Other host names that the certificate is valid for. */
  alsoCovers: string[];
  /** ISO date and time in UTC. */
  issuedAt: string;
  /** ISO date and time in UTC. */
  expiresAt: string;
  /** true: the panel renews the certificate by itself 14 days before it runs out. */
  autoRenew: boolean;
}

declare const tools: {
  /** Lists all sites in the hosting account, 20 per page, first page is 1. `nextPage` is null on the last page. */
  listSites(input: { page?: number }): Promise<{ sites: Site[]; nextPage: number | null }>;

  /** Lists the certificates of all sites, 20 per page, first page is 1. Each site has one certificate. */
  listCertificates(input: { page?: number }): Promise<{ certificates: Certificate[]; nextPage: number | null }>;

  /**
   * Renews one certificate for 90 days from now and returns it with its new dates.
   * Fails with an error if the domain cannot be validated; the message says why, and the old certificate stays in place.
   */
  renewCertificate(input: { certificateId: string }): Promise<Certificate>;
};
