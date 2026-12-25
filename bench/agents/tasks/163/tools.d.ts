declare const tools: {
  /** Lists the finished days for which the server still has a login log, oldest first. `day` is an ISO date in UTC. */
  listLogDays(input: {}): Promise<{ server: string; days: { day: string; lineCount: number }[] }>;

  /**
   * Reads the login log of one finished day (ISO date, UTC) as plain text, one entry per line, oldest first. Times in the log are UTC.
   * Every wrong password is one "Failed password" line; "invalid user" stands before names that do not exist on the server.
   * The log also has other entries, such as logins that worked. Examples of lines:
   *
   * Nov  2 08:14:09 studio sshd[4410]: Failed password for root from 192.0.2.10 port 50122 ssh2
   * Nov  2 08:14:15 studio sshd[4413]: Invalid user backup from 192.0.2.10 port 50140
   * Nov  2 08:14:17 studio sshd[4413]: Failed password for invalid user backup from 192.0.2.10 port 50140 ssh2
   * Nov  2 08:14:18 studio sshd[4413]: Connection closed by 192.0.2.10 port 50140 [preauth]
   * Nov  2 09:30:51 studio sshd[4502]: Accepted publickey for lena from 192.0.2.99 port 61200 ssh2
   */
  readLoginLog(input: { day: string }): Promise<{ server: string; day: string; text: string }>;
};
