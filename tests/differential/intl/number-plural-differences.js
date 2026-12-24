// CLDR 48: use the rounded mantissa for compact labels, the expanded value for units.
// See docs/intl-number.md for the differences from pinned qjs --experimental.
const compact = {notation: 'compact', compactDisplay: 'long'};
const days = {style: 'unit', unit: 'day', unitDisplay: 'long'};
function show(locale, options, ...values) {
    const n = new Intl.NumberFormat(locale, options), p = new Intl.PluralRules(locale, options);
    print(locale, values.map(x => `${n.format(x)}:${p.select(x)}`).join('|'));
}
show('fr-FR', compact, 999.5, 1050, 999499, 999500, 2000000);
show('ru', {...days, ...compact}, 1000, 21000, 999999, 2000000, 5000000);
show('pl', {...days, maximumFractionDigits: 0, roundingMode: 'halfCeil'}, -1.5, 1.5, 4.5, 21.5);
show('sl', {...days, minimumFractionDigits: 1}, 1, 2, 3);
show('sl', {...days, minimumFractionDigits: 1, trailingZeroDisplay: 'stripIfInteger'}, 1, 2, 3);
for (const locale of ['pt-BR', 'pt-PT']) show(locale, days, 0, 0.9995, 1.0005);
show('ar-EG', days, 0, 1, 1.9995, 3, 11, 102);
show('sv', {notation: 'engineering'}, -0.000123, 999999.5);
show('fa', {notation: 'scientific'}, 0.00125, -1850);
show('pl', {style: 'currency', currency: 'PLN', currencyDisplay: 'name', maximumFractionDigits: 0}, 0.5, 1.5, 4.5, 22);
for (const currencyDisplay of ['symbol', 'narrowSymbol', 'name', 'code'])
    show('fr-CA', {style: 'currency', currency: 'USD', currencyDisplay}, 1, 2);
const cy = new Intl.PluralRules('cy', {type: 'ordinal'});
print('cy', [0, 1, 2, 3, 5, 7, 10].map(x => cy.select(x)).join());
