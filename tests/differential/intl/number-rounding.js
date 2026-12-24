// Common ground: signed cash amounts, Indian grouping and yen without minor units.
const prices = (locale, currency, options, ...amounts) => {
    const f = new Intl.NumberFormat(locale, {style: 'currency', currency, ...options});
    print(locale, amounts.map(f.format).join('|'));
};
prices('de-CH', 'CHF', {roundingIncrement: 5, roundingMode: 'halfEven'}, 1.025, 1.075, -1.025, -1.075);
prices('hi-IN', 'INR', {roundingMode: 'halfCeil'}, '1234567.125', '-1234567.125');
prices('ja-JP', 'JPY', {roundingMode: 'halfFloor'}, -2.5, 2.5, -0.5, 0.5);
prices('de-DE', 'EUR', {roundingMode: 'trunc'}, -12.349, 12345.999);
