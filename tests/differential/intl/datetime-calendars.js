const day = Date.UTC(2024, 2, 15);
for (const calendar of ['buddhist', 'coptic', 'indian', 'islamicc', 'japanese', 'persian', 'roc', 'hebrew', 'chinese', 'dangi']) {
    const df = new Intl.DateTimeFormat('en', {calendar, timeZone: 'UTC'});
    const fields = df.formatToParts(day).filter(p => ['day', 'month', 'year', 'relatedYear'].includes(p.type));
    print(df.resolvedOptions().calendar, fields.map(p => p.type + ':' + p.value).join('/'));
}
const japan = new Intl.DateTimeFormat('en-u-ca-japanese', {timeZone: 'UTC', era: 'long', year: 'numeric'});
print(japan.format(Date.UTC(2019, 3, 30)), japan.format(Date.UTC(2019, 4, 1)));
