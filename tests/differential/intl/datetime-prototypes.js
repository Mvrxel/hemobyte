const date = new Date(Date.UTC(2024, 2, 10, 7, 4, 5));
const instant = Temporal.Instant.fromEpochMilliseconds(date.getTime());
const opts = {timeZone: 'America/New_York', hourCycle: 'h23'};
print(date.toLocaleString('en', {...opts}), instant.toLocaleString('en', {...opts}));
print(date.toLocaleDateString('en', {...opts}), date.toLocaleTimeString('en', {...opts, hour: '2-digit', minute: '2-digit'}));
const plain = instant.toZonedDateTimeISO(opts.timeZone).toPlainDateTime();
const day = plain.toPlainDate();
for (const value of [plain, day, plain.toPlainTime(), day.toPlainYearMonth(), day.toPlainMonthDay()]) {
    print(value.toLocaleString('en-u-ca-iso8601', {hourCycle: 'h23', timeZone: 'Pacific/Honolulu'}));
}
const zoned = new Temporal.ZonedDateTime(0n, '+05:45');
print(zoned.toLocaleString('en'), new Date(NaN).toLocaleString(null, null));
for (const show of [() => zoned.toLocaleString('en', opts), () => date.toLocaleDateString('en', {timeStyle: 'long'}),
                    () => day.toLocaleString('en', {dateStyle: 'short', timeStyle: 'short'})]) {
    try { print(show()); } catch (e) { print(e.name); }
}
