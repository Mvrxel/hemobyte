// A script that reads pages through an async generator, joins two sources and writes a ranked summary.
runScripts(170, i => `"use strict";
async function* pages(query) {
    let cursor = 0;
    do {
        const page = await search({query, cursor, size: 20});
        yield* page.hits;
        cursor = page.next;
    } while (cursor !== null);
}
const authors = new Map(), byTopic = {};
for await (const {id, author, topic, stars} of pages("cache ${i}")) {
    if (stars < 5) continue;
    if (!authors.has(author)) authors.set(author, await getAuthor(author));
    const {name, org} = authors.get(author);
    (byTopic[topic] ??= []).push({id, stars, by: \`\${name} (\${org ?? "independent"})\`});
}
const lines = Object.entries(byTopic)
    .map(([topic, items]) => ({topic, items: items.sort((a, b) => b.stars - a.stars || a.id - b.id), stars: items.reduce((sum, item) => sum + item.stars, 0)}))
    .sort((a, b) => b.stars - a.stars)
    .map(({topic, items, stars}) => \`## \${topic} (\${stars})\\n\` + items.slice(0, 3).map(item => \`- #\${item.id} \${item.by}: \${"*".repeat(item.stars % 7)}\`).join("\\n"));
const {url} = await publish(lines.join("\\n\\n"));
return {url, topics: lines.length, authors: authors.size};`, i => ({
    search: ({ cursor, size }) => ({
        hits: Array.from({ length: size }, (_, n) => {
            const id = cursor * size + n;
            return { id, author: "a" + id * 7 % 11, topic: ["memory", "disk", "network", "cpu"][id * 3 % 4], stars: (id * 31 + i) % 40 };
        }),
        next: cursor < 3 ? cursor + 1 : null
    }),
    getAuthor: id => ({ name: id.toUpperCase(), org: Number(id.slice(1)) % 3 ? "Org " + id : null }),
    publish: text => ({ url: `https://example.test/${text.length}` })
}));
