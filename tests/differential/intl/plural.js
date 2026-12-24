// Common ground with the pinned qjs --experimental implementation.
for (const locale of ['en', 'fr', 'ru', 'ja']) {
    const p = new Intl.PluralRules(locale);
    print(p.resolvedOptions().pluralCategories.join(),
          [0, -1, 2, 11, -22, 101, 1000000, NaN, Infinity].map(n => p.select(n)).join());
}
const p = new Intl.PluralRules('en');
const value = n => ({ valueOf() { print(n); return n; } });
for (const pair of [[1, 2], [2, 1], [NaN, 2], [1, undefined]]) {
    try { print(p.selectRange(value(pair[0]), pair[1] === undefined ? undefined : value(pair[1]))); }
    catch (e) { print(e.name); }
}
