interface Tag {
  /** Such as "v2.3.1". */
  name: string;
  commitId: string;
  taggedAt: string;
}

interface Commit {
  /** Full id, 40 characters. */
  id: string;
  author: string;
  committedAt: string;
  /**
   * The whole message: a first line, and sometimes an empty line and more text after it.
   * The first line follows the commit guide of the project: "kind: what changed" or "kind(part of the app): what changed".
   * The kinds are feat (something new), fix, chore, docs, refactor, style and test.
   * If the commit settles an issue, the last line is "Closes #12" or "Fixes #12".
   * Merges start with "Merge". A commit that takes back an earlier one has the first line `Revert "first line of the earlier commit"` and says "This reverts commit <full id>." in the text below.
   */
  message: string;
  filesChanged: number;
}

declare const tools: {
  /** Lists the version tags of the project, newest first. */
  listTags(input: {}): Promise<{ tags: Tag[] }>;
  /** Lists the commits on the main branch, newest first, 20 per page, starting with page 1. With `after`, a tag name or a full commit id, it lists only what came after that commit. */
  listCommits(input: { after?: string; page?: number }): Promise<{ commits: Commit[]; nextPage: number | null }>;
};
