async ({ start, maxDepth }) => {
  // Follow the links of a documentation site and build an outline with word counts
  const visited = new Set([start]);
  const pages = [];
  let level = [start];

  for (let depth = 0; depth <= maxDepth && level.length > 0; depth++) {
    const results = await Promise.all(level.map((url) => fetchPage({ url })));
    const next = [];
    for (const { url, markdown } of results) {
      const headings = [...markdown.matchAll(/^(#{1,3})\s+(.+)$/gm)].map((m) => ({ level: m[1].length, text: m[2] }));
      const links = [...markdown.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)].map((m) => m[2]);
      const words = markdown
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/[#*_`>\[\]()]/g, " ")
        .split(/\s+/)
        .filter(Boolean).length;
      pages.push({ url, depth, title: headings[0]?.text ?? url, sections: headings.length - 1, words });
      for (const link of links) {
        if (!visited.has(link)) {
          visited.add(link);
          next.push(link);
        }
      }
    }
    level = next;
  }

  const outline = pages.map((p) => `${"  ".repeat(p.depth)}- [${p.title}](${p.url}) — ${p.words} words`).join("\n");
  return { pages: pages.length, totalWords: pages.reduce((n, p) => n + p.words, 0), longest: [...pages].sort((a, b) => b.words - a.words)[0].url, outline };
}
