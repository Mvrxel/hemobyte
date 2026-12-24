// Run with qjs --experimental. The pin loses subsecond fields or the sign
// when balancing to nanoseconds, and miscounts negative fractional months.
const D = Temporal.Duration;
print(D.from('PT1.002003004S').round({largestUnit: 'nanosecond', relativeTo: '2020-02-29'}).nanoseconds);
print(D.from('-PT1S').round({largestUnit: 'nanosecond', relativeTo: '2000-01-01T00:00Z[UTC]'}).nanoseconds);
print(D.from('-P30DT1H').total({unit: 'month', relativeTo: '2001-03-31'}));
// A fractional hour must be the last field, even when the fraction is zero.
try { print(D.from('PT1.0H0M').toString()); } catch (e) { print(e.name); }
