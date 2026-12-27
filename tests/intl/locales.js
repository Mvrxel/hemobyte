// Prints what the locale methods, Intl and Temporal give for many languages, options and time zones. The npm package loads
// their code and tables from a second module. wasm/test/locales.mjs checks that it prints what the shell prints.
let state = 7;
const below = n => (state = Math.imul(state, 1103515245) + 12345 >>> 0, Math.floor(state / 2 ** 32 * n));
const pick = list => list[below(list.length)];
const shown = f => { try { return f() } catch (e) { return `${e.name}: ${e.message}` } };
const languages = [undefined, 'en-US', 'en', 'de', 'de-AT', 'fr-CA', 'ja', 'ar-EG', 'hi', 'sv', 'zh-Hant', 'th', 'pt-BR', 'ru', 'he', 'sr-Latn', 'es-MX', 'fa', 'bn', 'ko', 'pl', 'xx', 'not a tag'];

const numbers = [0, -0, 1, -1, 0.5, 1234.5, 1e21, -1e-7, 999999.9995, NaN, Infinity, -Infinity, 2 ** 53, 123456789012345680000];
for (let i = 0; i < 300; i++) numbers.push((below(2) ? 1 : -1) * below(2 ** 31) / 10 ** below(9) * 10 ** below(9));
const styles = [undefined, {}, { style: 'currency', currency: 'USD' }, { style: 'currency', currency: 'EUR', currencyDisplay: 'name' },
    { style: 'currency', currency: 'JPY', currencySign: 'accounting' }, { style: 'percent', maximumFractionDigits: 1 }, { minimumFractionDigits: 2 },
    { maximumFractionDigits: 0 }, { minimumIntegerDigits: 4, useGrouping: false }, { notation: 'compact' }, { notation: 'compact', compactDisplay: 'long' },
    { notation: 'scientific' }, { maximumSignificantDigits: 3 }, { style: 'unit', unit: 'kilometer-per-hour' }, { style: 'unit', unit: 'megabyte', unitDisplay: 'long' },
    { signDisplay: 'always' }, { style: 'currency' }, { style: 'nonsense' }];
print((1).toLocaleString('en', { style: 'currency', currency: 'CAD', currencyDisplay: 'narrowSymbol' }));
for (const n of numbers) for (const style of styles) print(n, shown(() => n.toLocaleString(pick(languages), style)));
for (const n of [0n, -5n, 12345678901234567890n]) print(shown(() => n.toLocaleString()), shown(() => n.toLocaleString(pick(languages), { style: 'currency', currency: 'GBP' })));

const zones = [undefined, 'UTC', 'America/New_York', 'Europe/Vienna', 'Asia/Kolkata', 'Asia/Tokyo', 'australia/sydney', 'Nowhere/Else', '+05:30'];
const looks = [undefined, {}, { dateStyle: 'full', timeStyle: 'long' }, { dateStyle: 'medium' }, { timeStyle: 'short' }, { month: 'short', day: 'numeric' },
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }, { hour: '2-digit', minute: '2-digit', hour12: false }, { year: '2-digit', month: '2-digit', day: '2-digit' },
    { hour: 'numeric', timeZoneName: 'short' }, { era: 'short', year: 'numeric' }, { month: 'nonsense' }];
for (let i = 0; i < 400; i++) {
    const date = new Date(i ? (below(2 ** 31) * 2 - 1e9) * 1000 : NaN), timeZone = pick(zones), look = pick(looks);
    const options = look && timeZone ? { ...look, timeZone } : look;
    for (const method of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) print(method, JSON.stringify(options), shown(() => date[method](pick(languages), options)));
}

const letters = ['a', 'B', 'c', 'A', 'z', 'é', 'E', 'é', 'ä', 'Ö', 'ß', 'ss', 'æ', 'ø', 'ñ', 'ł', '1', '2', '10', '02', ' ', '-', '_', '.', ',', "'", '"', '(', '/', '@', '$', '€', '%', '+', '=',
    'α', 'Ω', 'ж', 'Я', 'א', 'ب', 'ไ', 'क', '가', 'あ', 'ア', 'ﬁ', '①', '½', '😀', '́', '​', '\n', '’', '–'];
const orders = [undefined, {}, { numeric: true }, { sensitivity: 'base' }, { sensitivity: 'accent' }, { sensitivity: 'case' }, { caseFirst: 'upper' }, { ignorePunctuation: true }, { numeric: true, sensitivity: 'base' }, { sensitivity: 'nonsense' }];
for (let i = 0; i < 20000; i++) {
    const word = () => Array.from({ length: below(5) }, () => pick(letters)).join(''), a = word(), b = below(3) ? word() : a + pick(letters), order = pick(orders);
    print(JSON.stringify([a, b]), JSON.stringify(order), shown(() => a.localeCompare(b, pick(languages), order)));
}
print(['résumé', 'Resume', 'resume', 'Zebra', 'apple', 'Äpfel', 'item 10', 'item 9'].sort((a, b) => a.localeCompare(b)).join());
print([1234.5, new Date(0), 'x', null, 10n].toLocaleString(), new Float64Array([1234.5, 1e6]).toLocaleString(), ({}).toLocaleString());
print('ıIiİ'.toLocaleUpperCase('tr'), 'IİI'.toLocaleLowerCase(['az']), 'ΑΣ'.toLocaleLowerCase(), shown(() => 'a'.toLocaleUpperCase('not a tag')));

const seconds = [-1, 0, 1, 2, 3, 5, 11, 21, 100, 1.5];
for (const language of languages) {
    const show = (name, options, use) => print(language, name, JSON.stringify(options), shown(() => use(new Intl[name](language, options))));
    for (const type of ['conjunction', 'disjunction', 'unit']) for (const style of ['long', 'short', 'narrow']) show('ListFormat', { type, style }, f => [1, 2, 3, 4].map(n => f.format(['a', 'b', 'c', 'd'].slice(0, n))).join('|'));
    for (const numeric of ['auto', 'always']) for (const unit of ['day', 'week', 'month', 'year', 'hour']) show('RelativeTimeFormat', { numeric }, f => seconds.map(n => f.format(n, unit)).join('|'));
    for (const type of ['cardinal', 'ordinal']) show('PluralRules', { type }, f => seconds.map(n => f.select(n)).join('|'));
    for (const type of ['region', 'language', 'currency', 'script']) show('DisplayNames', { type }, f => [{ region: 'AT', language: 'fr', currency: 'JPY', script: 'Latn' }[type]].map(code => f.of(code)).join());
    for (const granularity of ['grapheme', 'word', 'sentence']) show('Segmenter', { granularity }, f => Array.from(f.segment('Hé, 👩‍👩‍👧 says: no. 東京 today!'), x => x.segment).join('|'));
    for (const style of ['long', 'short', 'digital']) show('DurationFormat', { style }, f => f.format({ days: 1, hours: 2, minutes: 30, seconds: 5 }));
    for (const calendar of ['gregory', 'japanese', 'hebrew', 'islamic-civil', 'chinese', 'buddhist']) show('DateTimeFormat', { calendar, dateStyle: 'long', timeZone: 'Asia/Tokyo' }, f => f.formatRange(0, 1e12) + JSON.stringify(f.formatToParts(17e11)));
    print(language, shown(() => JSON.stringify([new Intl.Locale(language).maximize(), new Intl.Locale(language).getWeekInfo?.(), Intl.getCanonicalLocales(language)])));
}
for (const key of ['calendar', 'collation', 'currency', 'numberingSystem', 'timeZone', 'unit']) print(key, Intl.supportedValuesOf(key).join());

const calendars = ['iso8601', 'gregory', 'japanese', 'hebrew', 'islamic-umalqura', 'chinese', 'dangi', 'persian', 'ethiopic', 'coptic', 'indian', 'roc'];
for (let i = 0; i < 1500; i++) {
    const at = (below(2 ** 31) * 4 - 4e9) * 1000, zone = pick(['UTC', 'America/New_York', 'Europe/Vienna', 'Australia/Lord_Howe', 'Asia/Kathmandu', 'Africa/Casablanca']), calendar = pick(calendars);
    const time = Temporal.Instant.fromEpochMilliseconds(at).toZonedDateTimeISO(zone).withCalendar(calendar), unit = pick(['years', 'months', 'weeks', 'days', 'hours', 'minutes']), step = { [unit]: below(200) - 100 };
    print(String(time), shown(() => String(time.add(step))), shown(() => [time.year, time.monthCode, time.day, time.daysInMonth, time.inLeapYear, time.era].join()),
        shown(() => String(time.until(time.add(step), { largestUnit: pick(['year', 'month', 'day', 'hour']) }))), shown(() => String(time.round({ smallestUnit: pick(['day', 'hour', 'minute']) }))),
        shown(() => time.toLocaleString(pick(languages), { calendar, dateStyle: 'full', timeStyle: 'long' })), shown(() => String(time.getTimeZoneTransition('next'))), shown(() => new Date(at).toTemporalInstant().toString()));
}
print(Reflect.ownKeys(globalThis).map(String).filter(key => key === 'Intl' || key === 'Temporal').join(), Object.keys(Object.getOwnPropertyDescriptors(Intl)).join(), Object.keys(Object.getOwnPropertyDescriptors(Temporal)).join());
