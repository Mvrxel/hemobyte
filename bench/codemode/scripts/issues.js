async () => {
  // Find open bugs assigned to the current user and summarize them
  const user = await getCurrentUser();
  const result = await searchIssues({ assignee: user.login, state: "open", labels: ["bug"], limit: 10 });

  if (result.items.length === 0) {
    return { message: "No open bugs assigned to you." };
  }

  const oldest = result.items.reduce((a, b) => (a.createdAt < b.createdAt ? a : b));
  const comments = await listComments({ issue: oldest.number });

  return {
    user: user.name,
    total: result.total,
    issues: result.items.map((issue) => ({
      id: `#${issue.number}`,
      title: issue.title,
      priority: issue.labels.find((label) => label.startsWith("p")) ?? "none",
    })),
    oldest: {
      number: oldest.number,
      lastComment: comments.length ? comments[comments.length - 1].body.slice(0, 80) : null,
    },
  };
}
