const D = Temporal.Duration;
for (const s of ['P1Y2M3W4DT5H6M7.00800901S', '-PT1,025M', 'PT0.000000001H', 'PT0S']) {
    const d = D.from(s);
    print(d.toJSON(), d.sign, d.blank, d.negated().toString({fractionalSecondDigits: 6}));
}
const d = D.from({days: 1, seconds: 60, nanoseconds: 1});
print(d.add('-PT24H').toString(), d.subtract('PT1M').toString(), d.total('nanoseconds'));
print(D.compare(d, 'PT24H1M'), D.from('P1M').total({unit: 'day', relativeTo: '2024-01-31'}));
for (const roundingMode of ['halfCeil', 'halfEven', 'halfExpand', 'halfTrunc']) {
    print(roundingMode, D.from('-PT2.5S').round({smallestUnit: 'seconds', roundingMode}).seconds);
}
for (const arg of ['PT1.5H1M', {hours: 1, minutes: -1}, {seconds: 2**53}, {}, 42]) {
    try { print(D.from(arg).toJSON()); } catch (e) { print(e.name); }
}
