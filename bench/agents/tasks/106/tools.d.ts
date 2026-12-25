interface Package {
  id: string;
  /** Full name in the internal package registry. */
  name: string;
  description: string | null;
  latestVersion: string;
  ownerTeam: string;
}

interface Dependent {
  repository: string;
  /** Path of the file in the repository that declares the package. */
  manifestPath: string;
  /** The version in use on the default branch: major, minor and patch number, for example "2.15.3". */
  version: string;
  /** The team that owns the repository, null if none is entered. */
  team: string | null;
  /** Archived repositories are read-only and are no longer deployed. */
  archived: boolean;
  /** UTC */
  lastCommitAt: string;
}

declare const tools: {
  /** Searches the internal package registry for packages whose name or description contains the text. */
  searchPackages(input: { query: string }): Promise<{ packages: Package[] }>;

  /**
   * Lists where a package is used, sorted by repository, 25 entries per page. There is one entry per manifest, so a repository with several manifests appears several times.
   * `nextPage` is null on the last page. Fails if the package id is unknown.
   */
  listDependents(input: { packageId: string; page?: number }): Promise<{ dependents: Dependent[]; totalEntries: number; nextPage: number | null }>;
};
