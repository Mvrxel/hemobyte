// Prints what the locale methods give in English, for the full build and for one exported with --no-globals.
// Both have to print the same. See docs/intl-subset.md.
let state = 7;
const below = n => (state = Math.imul(state, 1103515245) + 12345 >>> 0, Math.floor(state / 2 ** 32 * n));
const pick = list => list[below(list.length)];
const shown = f => { try { return f() } catch (e) { return `${e.name}: ${e.message}` } };

const numbers = [0, -0, 1, -1, 0.5, 1234.5, 1e21, -1e-7, 999999.9995, NaN, Infinity, -Infinity, 2 ** 53, 123456789012345680000];
for (let i = 0; i < 300; i++) numbers.push((below(2) ? 1 : -1) * below(2 ** 31) / 10 ** below(9) * 10 ** below(9));
const styles = [undefined, {}, { style: 'currency', currency: 'USD' }, { style: 'currency', currency: 'EUR', currencyDisplay: 'name' },
    { style: 'currency', currency: 'JPY', currencySign: 'accounting' }, { style: 'percent', maximumFractionDigits: 1 }, { minimumFractionDigits: 2 },
    { maximumFractionDigits: 0 }, { minimumIntegerDigits: 4, useGrouping: false }, { notation: 'compact' }, { notation: 'compact', compactDisplay: 'long' },
    { notation: 'scientific' }, { maximumSignificantDigits: 3 }, { style: 'unit', unit: 'kilometer-per-hour' }, { style: 'unit', unit: 'megabyte', unitDisplay: 'long' },
    { signDisplay: 'always' }, { style: 'currency' }, { style: 'nonsense' }];
for (const n of numbers) for (const style of styles) print(n, shown(() => n.toLocaleString(below(2) ? 'en-US' : undefined, style)));
for (const n of [0n, -5n, 12345678901234567890n]) print(shown(() => n.toLocaleString()), shown(() => n.toLocaleString('en', { style: 'currency', currency: 'GBP' })));

const zones = [undefined, 'UTC', 'America/New_York', 'Europe/Vienna', 'Asia/Kolkata', 'Asia/Tokyo', 'australia/sydney', 'Nowhere/Else', '+05:30'];
const looks = [undefined, {}, { dateStyle: 'full', timeStyle: 'long' }, { dateStyle: 'medium' }, { timeStyle: 'short' }, { month: 'short', day: 'numeric' },
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }, { hour: '2-digit', minute: '2-digit', hour12: false }, { year: '2-digit', month: '2-digit', day: '2-digit' },
    { hour: 'numeric', timeZoneName: 'short' }, { era: 'short', year: 'numeric' }, { month: 'nonsense' }];
for (let i = 0; i < 400; i++) {
    const date = new Date(i ? (below(2 ** 31) * 2 - 1e9) * 1000 : NaN), timeZone = pick(zones), look = pick(looks);
    const options = look && timeZone ? { ...look, timeZone } : look;
    for (const method of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) print(method, JSON.stringify(options), shown(() => date[method](below(2) ? 'en-US' : undefined, options)));
}

const letters = ['a', 'B', 'c', 'A', 'z', 'é', 'E', 'é', 'ä', 'Ö', 'ß', 'ss', 'æ', 'ø', 'ñ', 'ł', '1', '2', '10', '02', ' ', '-', '_', '.', ',', "'", '"', '(', '/', '@', '$', '€', '%', '+', '=',
    'α', 'Ω', 'ж', 'Я', 'א', 'ب', 'ไ', 'क', '가', 'あ', 'ア', 'ﬁ', '①', '½', '😀', '́', '​', '\n', '’', '–'];
const orders = [undefined, {}, { numeric: true }, { sensitivity: 'base' }, { sensitivity: 'accent' }, { sensitivity: 'case' }, { caseFirst: 'upper' }, { ignorePunctuation: true }, { numeric: true, sensitivity: 'base' }, { sensitivity: 'nonsense' }];
for (let i = 0; i < 20000; i++) {
    const word = () => Array.from({ length: below(5) }, () => pick(letters)).join(''), a = word(), b = below(3) ? word() : a + pick(letters), order = pick(orders);
    print(JSON.stringify([a, b]), JSON.stringify(order), shown(() => a.localeCompare(b, below(2) ? 'en-US' : undefined, order)));
}
print(['résumé', 'Resume', 'resume', 'Zebra', 'apple', 'Äpfel', 'item 10', 'item 9'].sort((a, b) => a.localeCompare(b)).join());
print([1234.5, new Date(0), 'x', null, 10n].toLocaleString(), new Float64Array([1234.5, 1e6]).toLocaleString(), ({}).toLocaleString());
print('ıIiİ'.toLocaleUpperCase('tr'), 'IİI'.toLocaleLowerCase(['az']), 'ΑΣ'.toLocaleLowerCase(), shown(() => 'a'.toLocaleUpperCase('not a tag')));
