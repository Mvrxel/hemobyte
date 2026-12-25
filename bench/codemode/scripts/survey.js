async ({ surveyId }) => {
  // Statistics over all responses: averages, spread, histogram and correlations between questions
  const survey = await getSurvey({ surveyId });
  const { responses } = await getResponses({ surveyId, format: "compact" });

  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const median = (xs) => {
    const sorted = [...xs].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };
  const stdDev = (xs) => {
    const m = mean(xs);
    return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
  };
  const correlation = (xs, ys) => {
    const mx = mean(xs), my = mean(ys);
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < xs.length; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      dx += (xs[i] - mx) ** 2;
      dy += (ys[i] - my) ** 2;
    }
    return num / Math.sqrt(dx * dy);
  };
  const round = (n) => Math.round(n * 100) / 100;

  const columns = survey.questions.map((_, q) => responses.map((r) => r.answers[q]));
  const questions = survey.questions.map((question, q) => {
    const values = columns[q].filter((v) => v !== null);
    const histogram = values.reduce((acc, v) => ({ ...acc, [v]: (acc[v] ?? 0) + 1 }), {});
    return { question: question.text, answered: values.length, mean: round(mean(values)), median: median(values), stdDev: round(stdDev(values)), histogram };
  });

  let strongest = { r: 0 };
  for (let a = 0; a < columns.length; a++) {
    for (let b = a + 1; b < columns.length; b++) {
      const pairs = responses.filter((r) => r.answers[a] !== null && r.answers[b] !== null);
      const r = correlation(pairs.map((p) => p.answers[a]), pairs.map((p) => p.answers[b]));
      if (Math.abs(r) > Math.abs(strongest.r)) strongest = { r: round(r), between: [survey.questions[a].text, survey.questions[b].text] };
    }
  }
  return { title: survey.title, responses: responses.length, questions, strongest };
}
