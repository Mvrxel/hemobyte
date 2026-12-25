const topics = ["install", "configure", "deploy", "monitor", "scale", "secure", "debug", "extend", "migrate", "test", "release", "backup", "restore"];
function page(url) {
    const n = url === "/docs" ? 0 : topics.indexOf(url.split("/")[2]) + 1, name = n ? topics[n - 1] : "Documentation";
    const links = topics.filter((_, i) => i + 1 > n * 3 && i + 1 <= n * 3 + 3);
    const part = k => `## Step ${k} of ${name}\n\nRun the **command** below, then check the output. It takes about ${k * 3 + n} minutes and needs _no_ downtime. ${"Read every line before you confirm the change. ".repeat(1 + (n + k) % 4)}\n\n\`\`\`sh\ntool ${name} --step ${k} --force=false\n\`\`\`\n`;
    return `# ${name[0].toUpperCase() + name.slice(1)}\n\nThis page explains ${name}. See also ${links.map(t => `[${t}](/docs/${t})`).join(", ")} and [the home page](/docs).\n\n` + Array.from({ length: 4 + n % 4 }, (_, k) => part(k + 1)).join("\n");
}
({ input: { start: "/docs", maxDepth: 3 }, tools: { fetchPage: ({ url }) => ({ url, status: 200, markdown: page(url) }) } })
