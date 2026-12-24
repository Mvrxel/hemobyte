const t = Date.UTC(2000, 1, 29, 13, 4, 5);
for (const locale of ['en-US', 'de', 'ja']) {
    const df = new Intl.DateTimeFormat(locale, {dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC'});
    const format = df.format;
    print(locale, format.call(null, t), df.formatToParts(t).map(p => p.value).join('') === format(t));
}
const fmt = Intl.DateTimeFormat('en', {timeZone: 'UTC', weekday: 'short', year: 'numeric', month: 'long', day: '2-digit'});
print(JSON.stringify(fmt.resolvedOptions()), JSON.stringify(fmt.formatToParts(0)));
