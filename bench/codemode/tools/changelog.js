const types = ["feat", "fix", "fix", "chore", "docs", "perf", "test"], scopes = ["parser", "cli", null, "api", "ui"], people = ["mira", "jon", "dependabot[bot]", "li", "sofia"];
({ input: { repo: "acme/tool", from: "v2.3.0", to: "v2.4.0" }, tools: {
    listCommits: ({ page, perPage }) => Array.from({ length: page < 3 ? perPage : 21 }, (_, i) => { const n = (page - 1) * 50 + i, scope = scopes[n % 5], sha = (n * 2654435761 >>> 0).toString(16).padStart(8, "0").repeat(5);
        return { sha, commit: { message: `${types[n % 7]}${scope ? `(${scope})` : ""}${n % 31 === 7 ? "!" : ""}: ${["add", "handle", "remove", "speed up"][n % 4]} ${["empty input", "long lines", "the old format", "nested lists"][n * 3 % 4]} in case ${n}${n % 4 ? ` (#${800 + n})` : ""}` + (n % 9 === 4 ? "\n\nThis was reported twice.\nBREAKING CHANGE: the option is gone" : ""), author: { name: people[n % 5], date: "2026-11-11T11:11:11Z" } }, author: n % 13 ? { login: people[n % 5], id: n % 5 } : null, parents: [{ sha: sha.slice(8) + sha.slice(0, 8) }] }; }),
    createRelease: ({ repo, tag }) => ({ id: 31, url: `https://git.example.test/${repo}/releases/${tag}` }),
} })
