const TAB = "Test evening";
const PRIORITIES = { High: "urgent", Normal: "normal", Low: "low" };
const normalize = (title) => title.trim().replace(/\s+/g, " ").toLowerCase();
const isBlank = (value) => value === null || value.trim() === "";

const { rows } = await tools.readBugSheet({ tab: TAB });

// All open issues of the booking app, by title
const keyByTitle = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listIssues({ project: "BOAT", status: "open", page });
  for (const issue of result.issues) {
    const title = normalize(issue.title);
    if (!keyByTitle.has(title)) keyByTitle.set(title, issue.key);
  }
  page = result.nextPage;
}

const bugRows = rows.filter((r) => r.row > 1);
const alreadyNumbered = bugRows.filter((r) => !isBlank(r.issue));
const todo = bugRows.filter((r) => isBlank(r.issue));

const created = [];
const linkedToExisting = [];
const withoutTitle = [];
const notCreated = [];
const cells = [];

// One after the other, so that a bug that is in the sheet twice gets only one issue
for (const r of todo) {
  if (isBlank(r.title)) {
    withoutTitle.push({ row: r.row, foundBy: r.foundBy, whatHappened: r.whatHappened });
    continue;
  }
  const title = normalize(r.title);
  let key = keyByTitle.get(title);
  if (key) {
    linkedToExisting.push({ row: r.row, title: r.title.trim(), issue: key });
  } else {
    const input = {
      project: "BOAT",
      type: "bug",
      title: r.title.trim(),
      priority: PRIORITIES[r.priority] ?? "normal",
    };
    if (!isBlank(r.whatHappened)) input.description = r.whatHappened.trim();
    try {
      const issue = await tools.createIssue(input);
      key = issue.key;
    } catch (error) {
      notCreated.push({ row: r.row, title: input.title, error: error.message });
      continue;
    }
    keyByTitle.set(title, key);
    created.push({ row: r.row, title: input.title, priority: input.priority, issue: key, hasDescription: "description" in input });
  }
  cells.push({ row: r.row, column: "Issue", value: key });
}

// Write the numbers back, at most 10 cells per call
let cellsWritten = 0;
const notWrittenBack = [];
for (let i = 0; i < cells.length; i += 10) {
  const batch = cells.slice(i, i + 10);
  try {
    const { updatedCells } = await tools.writeCells({ tab: TAB, cells: batch });
    cellsWritten += updatedCells;
  } catch (error) {
    notWrittenBack.push({ cells: batch.map((c) => ({ row: c.row, issue: c.value })), error: error.message });
  }
}

return {
  created,
  linkedToExisting,
  alreadyNumbered: alreadyNumbered.map((r) => ({ row: r.row, issue: r.issue })),
  withoutTitle,
  notCreated,
  cellsToWrite: cells.length,
  cellsWritten,
  notWrittenBack,
};
