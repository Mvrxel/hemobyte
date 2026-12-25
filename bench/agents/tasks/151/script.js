const LABEL = "waiting for reporter";
const CUTOFF = Date.parse("2026-01-08T18:30:00Z"); // three months ago

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// After a 503 nothing has been saved, so the same call can safely be made again.
async function withRetry(call) {
  const MAX_ATTEMPTS = 6;
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (!String(error.message).startsWith("503") || attempt === MAX_ATTEMPTS) throw error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
}

async function listOpenIssues(label) {
  const byNumber = new Map();
  let page = 1;
  while (page !== null) {
    const result = await withRetry(() => tools.listIssues({ state: "open", page, ...(label ? { label } : {}) }));
    for (const issue of result.issues) byNumber.set(issue.number, issue);
    page = result.nextPage;
  }
  return [...byNumber.values()];
}

// Read the complete list before anything is closed, because closing moves the pages.
let waiting = await listOpenIssues(LABEL);
if (waiting.length === 0) {
  // The label may be spelled slightly differently, such as "Waiting-for-reporter".
  const norm = (s) => s.toLowerCase().replace(/[\s_-]+/g, " ").trim();
  const allOpen = await listOpenIssues();
  waiting = allOpen.filter((i) => i.labels.some((l) => norm(l) === LABEL));
  if (waiting.length === 0) {
    return {
      closed: [],
      problem: `No open issues with the label "${LABEL}"`,
      labelsInUse: [...new Set(allOpen.flatMap((i) => i.labels))],
    };
  }
}

const describe = (issue) => ({ number: issue.number, title: issue.title, lastActivity: issue.updatedAt });
const isSecurity = (issue) => issue.labels.some((l) => l.toLowerCase().includes("security"));

const stale = waiting.filter((i) => i.state === "open" && Date.parse(i.updatedAt) <= CUTOFF);
const isProtected = (issue) => issue.pinned || isSecurity(issue);
const toClose = stale.filter((i) => !isProtected(i)).sort((a, b) => a.number - b.number);

const closed = [];
const failed = [];
for (const issue of toClose) {
  const body =
    `Hi @${issue.author}, we haven't heard back on this one for a while, so I'm closing it for now. ` +
    `If the problem is still there, please feel free to open it again and add any details you have. ` +
    `Thanks for taking the time to report it!`;
  let noteLeft = false;
  try {
    await withRetry(() => tools.addComment({ issueNumber: issue.number, body }));
    noteLeft = true;
    await withRetry(() => tools.closeIssue({ issueNumber: issue.number, reason: "not_planned" }));
    closed.push(describe(issue));
  } catch (error) {
    failed.push({ ...describe(issue), noteLeft, error: error.message });
  }
}

return {
  closed,
  failed,
  leftAlone: stale
    .filter(isProtected)
    .map((i) => ({ ...describe(i), pinned: i.pinned, security: isSecurity(i) })),
  stillWithinThreeMonths: waiting.length - stale.length,
};
