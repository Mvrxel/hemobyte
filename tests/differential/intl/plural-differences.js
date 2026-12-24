// CLDR 48 and ECMA-402: two, zero, other, one, other, few.
// Pinned qjs --experimental: other, other, other, other, one, TypeError.
const ar = new Intl.PluralRules('ar');
print(new Intl.PluralRules('en', {type: 'ordinal'}).select(22));
print(ar.selectRange(0, 1), ar.selectRange(1, 0));
print(ar.selectRange(1, 1.0001));
print(new Intl.PluralRules('en', {maximumFractionDigits: 0, roundingMode: 'ceil'}).select('1.0000000000000001'));
try { print(new Intl.PluralRules('pl').select(90071992547409993n)); } catch (e) { print(e.name); }
