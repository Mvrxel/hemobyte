async ({ question }) => {
  // Search with several phrasings, merge the hits and rank the passages against the question
  const stopWords = new Set(["the", "a", "an", "is", "are", "of", "to", "in", "how", "do", "i", "what", "and", "for", "my"]);
  const tokenize = (text) => text.toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => !stopWords.has(w)) ?? [];

  const terms = tokenize(question);
  const queries = [question, terms.join(" "), ...terms.map((t) => `"${t}"`), ...terms.slice(1).map((t, i) => `${terms[i]} ${t}`)];
  const responses = await Promise.all(queries.map((query) => searchDocs({ query, limit: 8 })));

  const documents = new Map();
  for (const { hits } of responses) {
    for (const hit of hits) {
      if (!documents.has(hit.id)) documents.set(hit.id, { ...hit, tokens: tokenize(hit.title + " " + hit.text), matches: 0 });
      documents.get(hit.id).matches++;
    }
  }

  // BM25
  const docs = [...documents.values()];
  const averageLength = docs.reduce((n, d) => n + d.tokens.length, 0) / docs.length;
  const documentFrequency = Object.fromEntries(terms.map((t) => [t, docs.filter((d) => d.tokens.includes(t)).length]));
  const score = (doc) =>
    terms.reduce((sum, term) => {
      const frequency = doc.tokens.filter((t) => t === term).length;
      const idf = Math.log(1 + (docs.length - documentFrequency[term] + 0.5) / (documentFrequency[term] + 0.5));
      return sum + (idf * frequency * 2.2) / (frequency + 1.2 * (0.25 + (0.75 * doc.tokens.length) / averageLength));
    }, 0);

  const ranked = docs
    .map((doc) => ({ id: doc.id, title: doc.title, url: doc.url, matches: doc.matches, score: Math.round(score(doc) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score || a.id - b.id);
  return { searched: queries.length, candidates: docs.length, results: ranked.slice(0, 5) };
}
