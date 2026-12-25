interface FileEntry {
  path: string;
  type: "file" | "directory";
  sizeBytes: number;
  /** UTC. */
  modifiedAt: string;
  modifiedBy: string;
}

declare const tools: {
  /** Lists the files and directories in one directory of a server. */
  listFiles(input: { host: string; directory: string }): Promise<{ entries: FileEntry[] }>;

  /** Reads a text file from a server. Lines in `content` end with "\n". Passwords are replaced by "********". */
  readFile(input: {
    /** Short host name, such as "app-01". */
    host: string;
    /** Full path of the file. */
    path: string;
  }): Promise<{ host: string; path: string; content: string; modifiedAt: string; modifiedBy: string }>;
};
