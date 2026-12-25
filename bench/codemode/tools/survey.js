({ input: { surveyId: "s-19" }, tools: {
    getSurvey: () => ({ title: "Developer survey", questions: ["Build speed", "Documentation", "Support", "Price", "Overall"].map((text, id) => ({ id, text, type: "rating", max: 10 })) }),
    getResponses: () => ({ responses: Array.from({ length: 700 }, (_, n) => { const mood = n * 7919 % 7; return { id: n, at: 1766000000 + n * 61, answers: [mood + n % 4, (n * 31 + mood) % 11, n % 17 === 3 ? null : 10 - mood, n * n % 11, Math.min(10, mood + 2 + n % 3)] }; }) }),
} })
