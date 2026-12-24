const fmt = new Intl.DateTimeFormat('en-US', {year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'});
const day = 86400000;
for (const end of [1, day, day * 32, -day]) {
    const parts = fmt.formatRangeToParts(0, end);
    print(parts.map(p => p.type + ':' + p.source).join(','), parts.map(p => p.value).join('') === fmt.formatRange(0, end));
}
const log = [];
const date = { valueOf() { log.push('date'); return NaN; } };
try { fmt.formatRange(date, new Temporal.PlainDate(2000, 12, 1)); } catch (e) { print(e.name, log.join(',')); }
