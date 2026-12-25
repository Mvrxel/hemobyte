const day = "2026-11-15";
const { days } = await tools.listLogDays({});
const logDay = days.find((d) => d.day === day);
if (!logDay) {
  return { problem: `The server has no login log for ${day}`, availableDays: days.map((d) => d.day) };
}

const log = await tools.readLoginLog({ day });
const lines = log.text.split(/\r?\n/).filter((line) => line.trim() !== "");

const byAddress = new Map();
const accepted = [];
const unreadable = [];
let totalFailed = 0;

for (const line of lines) {
  const entry = line.match(/^\w{3}\s+\d+\s+(\d\d:\d\d:\d\d)\s+\S+\s+[^\s\[]+\[\d+\]:\s(.*)$/);
  if (!entry) {
    if (line.includes("Failed password for")) unreadable.push(line);
    continue;
  }
  const [, time, message] = entry;

  const login = message.match(/^Accepted (\S+) for (.*) from (\S+) port \d+/);
  if (login) {
    accepted.push({ time, method: login[1], user: login[2], address: login[3] });
    continue;
  }

  if (!message.startsWith("Failed password for ")) continue;
  // The name comes from the attacker and can contain anything, so the address is read from the end of the line.
  const failed = message.match(/^Failed password for (?:invalid user )?(.*) from (\S+) port \d+(?: ssh\d*)?\s*$/);
  if (!failed) {
    unreadable.push(line);
    continue;
  }
  totalFailed++;
  const user = failed[1].replace(/[\x00-\x1f\x7f]/g, "?").trim() || "(empty)";
  const address = failed[2];
  let row = byAddress.get(address);
  if (!row) {
    row = { address, count: 0, first: time, last: time, users: new Map() };
    byAddress.set(address, row);
  }
  row.count++;
  if (time < row.first) row.first = time;
  if (time > row.last) row.last = time;
  row.users.set(user, (row.users.get(user) ?? 0) + 1);
}

const worst = [...byAddress.values()]
  .filter((row) => row.count > 20)
  .sort((a, b) => b.count - a.count || a.first.localeCompare(b.first));

// Breaks a long list of names into several lines, which continue in the last column.
const wrapNames = (names, width) => {
  const wrapped = [];
  let current = "";
  names.forEach((name, i) => {
    const piece = name + (i < names.length - 1 ? "," : "");
    if (current && current.length + 1 + piece.length > width) {
      wrapped.push(current);
      current = piece;
    } else {
      current = current ? `${current} ${piece}` : piece;
    }
  });
  if (current) wrapped.push(current);
  return wrapped;
};

let table = null;
if (worst.length > 0) {
  const header = ["Address", "Wrong passwords", "First", "Last", "User names tried"];
  const rows = [];
  for (const row of worst) {
    const names = [...row.users].sort((a, b) => b[1] - a[1]).map(([name]) => name);
    wrapNames(names, 50).forEach((part, i) => {
      rows.push(i === 0 ? [row.address, String(row.count), row.first, row.last, part] : ["", "", "", "", part]);
    });
  }
  const widths = header.map((title, i) => Math.max(title.length, ...rows.map((r) => r[i].length)));
  const format = (cells) =>
    cells
      .map((cell, i) => (i === 1 ? cell.padStart(widths[i]) : cell.padEnd(widths[i])))
      .join("  ")
      .trimEnd();
  table = [
    `Wrong passwords on server ${log.server}, 15 November 2026, all times in UTC`,
    "",
    format(header),
    widths.map((width) => "-".repeat(width)).join("  "),
    ...rows.map(format),
  ].join("\n");
}

const worstAddresses = new Set(worst.map((row) => row.address));

return {
  server: log.server,
  day,
  table,
  addressesInTable: worst.length,
  wrongPasswordsInTable: worst.reduce((sum, row) => sum + row.count, 0),
  wrongPasswordsInWholeLog: totalFailed,
  addressesWith20OrFewer: byAddress.size - worst.length,
  // Should be empty: a login that worked from one of these addresses means that a password was guessed.
  successfulLoginsFromTheseAddresses: accepted.filter((login) => worstAddresses.has(login.address)),
  linesRead: lines.length,
  linesExpected: logDay.lineCount,
  unreadableFailedPasswordLines: { count: unreadable.length, examples: unreadable.slice(0, 5) },
};
