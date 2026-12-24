const D = Temporal.Duration;
for (const relativeTo of ['2024-03-10[America/New_York]', '2024-11-03[America/New_York]',
    '2025-11-02T01:00-08:00[America/Vancouver]',
    '2011-12-29T12:00[Pacific/Apia]']) {
    print(D.compare('P1D', 'PT24H', {relativeTo}), D.from('P1D').total({unit: 'hour', relativeTo}),
        D.from('PT12H').total({unit: 'day', relativeTo}), D.from('-PT12H').total({unit: 'day', relativeTo}));
    print(D.from('PT13H').round({relativeTo, largestUnit: 'day', smallestUnit: 'hour',
        roundingIncrement: 12, roundingMode: 'ceil'}).toString());
}
