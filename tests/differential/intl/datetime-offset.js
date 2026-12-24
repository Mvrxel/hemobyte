for (const timeZone of ['+0545', '-03', 'UTC']) {
    const df = new Intl.DateTimeFormat('en-u-hc-h23', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3, timeZone
    });
    print(JSON.stringify(df.resolvedOptions()));
    print(df.format(-1.5), df.format(new Date(2)), df.format(Temporal.Instant.fromEpochMilliseconds(999)));
    print(df.format(new Temporal.PlainDateTime(2024, 12, 31, 23, 59, 59, 987)));
}
