const fmt = new Intl.DateTimeFormat('en-US', {timeZone: 'Europe/Vienna', timeZoneName: 'long'});
for (const date of ['2024-01-15', '2024-07-15']) {
    const instant = Temporal.Instant.from(date + 'T12:00Z');
    const zoned = instant.toZonedDateTimeISO('Europe/Vienna');
    const name = fmt.formatToParts(instant).find(p => p.type === 'timeZoneName').value;
    print(zoned.toLocaleString('en-US', {timeZoneName: 'long'}), name);
}
