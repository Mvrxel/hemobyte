const FROM = Date.parse("2026-03-01T00:00:00Z");
const UNTIL = Date.parse("2026-04-01T00:00:00Z");

// Reviews are in the language of the author, so look for "sync" in other languages and scripts too.
const SYNC = new RegExp(
  [
    "sync", // English, German, French, Dutch, Polish, Czech: sync, synchron...
    "synk", // Swedish, Danish, Norwegian, Finnish
    "sincron", // Spanish, Italian, Portuguese, Romanian, Catalan
    "sin[ck]?hron", // Lithuanian, Latvian, Serbian
    "sinkron", // Croatian, Slovenian, Indonesian
    "szinkron", // Hungarian
    "senkron", // Turkish
    "sünkroon|sünkroni", // Estonian
    "abgleich|abgeglichen", // German
    "синхрон|синкрон|синк", // Russian, Ukrainian, Bulgarian
    "συγχρον|σύγχρον", // Greek
    "同期|シンク", // Japanese
    "同步", // Chinese
    "동기화|싱크", // Korean
    "مزامن|تزامن", // Arabic
    "סנכר|סינכר|מסתנכר", // Hebrew
    "सिंक", // Hindi
    "ซิงค์|ซิงก์", // Thai
    "đồng bộ", // Vietnamese
  ].join("|"),
  "iu"
);

const found = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listReviews({ stars: [1, 2], page });
  for (const review of result.reviews) found.set(`${review.store}:${review.id}`, review);
  // Newest first: once a page reaches back before March, the rest is older still.
  const reachedFebruary = result.reviews.some((r) => Date.parse(r.postedAt) < FROM);
  page = reachedFebruary ? null : result.nextPage;
}

const unanswered = [...found.values()].filter((r) => {
  const posted = Date.parse(r.postedAt);
  return r.stars <= 2 && posted >= FROM && posted < UNTIL && !r.reply;
});

const aboutSync = unanswered
  .filter((r) => SYNC.test(`${r.title ?? ""}\n${r.text ?? ""}`.normalize("NFC")))
  .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));

return {
  count: aboutSync.length,
  unansweredOneAndTwoStarReviewsInMarch: unanswered.length,
  reviews: aboutSync.map((r) => ({
    name: r.author,
    postedAt: r.postedAt,
    stars: r.stars,
    store: r.store,
    title: r.title,
    text: r.text,
    language: r.language,
    appVersion: r.appVersion,
  })),
};
