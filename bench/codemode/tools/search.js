const words = "reset password account email token session expire login user admin policy export backup restore billing invoice plan limit webhook retry api key rotate secret region deploy build cache log metric alert".split(" ");
const text = n => Array.from({ length: 60 }, (_, i) => words[(n * 17 + i * i * 7 + (i >> 2)) % words.length] + (i % 12 === 11 ? "." : "")).join(" ");
const hash = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
({ input: { question: "How do I reset the password of a user account and expire the session token?" }, tools: {
    searchDocs: ({ query, limit }) => ({ query, took: 12, hits: Array.from({ length: limit }, (_, i) => { const id = (hash(query) + i * 11) % 60; return { id, title: `About ${words[id % words.length]} and ${words[id * 3 % words.length]}`, url: `https://docs.example.test/${id}`, text: text(id), updated: "2026-07-01" }; }) }),
} })
