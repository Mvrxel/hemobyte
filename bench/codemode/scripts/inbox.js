async ({ since }) => {
  // Read the unread threads, extract action items and dates, and draft a digest
  const threads = await listThreads({ query: `is:unread after:${since}` });
  const actionWords = ["please", "could you", "can you", "need to", "by friday", "deadline", "asap"];
  const actions = [];
  const people = {};

  for (const thread of threads) {
    const { messages } = await getThread({ id: thread.id });
    for (const message of messages) {
      const [, name = message.from, address = message.from] = message.from.match(/^"?([^"<]+?)"?\s*<([^>]+)>$/) ?? [];
      people[address] = (people[address] ?? 0) + 1;

      const body = message.body
        .split("\n")
        .filter((line) => !line.startsWith(">"))
        .join("\n")
        .split(/\n--\s*\n/)[0];
      const sentences = body.split(/(?<=[.!?])\s+/);
      for (const sentence of sentences) {
        const lower = sentence.toLowerCase();
        if (actionWords.some((word) => lower.includes(word))) {
          const due = sentence.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1] ?? null;
          actions.push({ from: name, subject: thread.subject, text: sentence.trim().slice(0, 120), due });
        }
      }
    }
  }

  actions.sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  const topSenders = Object.entries(people).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 3);
  const digest = actions.map((a, i) => `${i + 1}. [${a.due ?? "no date"}] ${a.from}: ${a.text}`).join("\n");
  const draft = await createDraft({ to: "me@example.test", subject: `Digest: ${actions.length} action items`, body: digest });
  return { threads: threads.length, actions: actions.length, next: actions[0] ?? null, topSenders, draftId: draft.id };
}
