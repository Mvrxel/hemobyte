# Number formatting and plural selection

`Intl.NumberFormat` and `Intl.PluralRules` round the same exact decimal digits.
Plural selection sees visible fractional zeros: in Slovenian, `2` selects `two`,
but `2.0` selects `few`. With `trailingZeroDisplay: "stripIfInteger"`, `2.0`
becomes `2` before selection. The regional distinction also matters: Portuguese
zero selects `one` in Brazil and `other` in Portugal.

Compact labels use the rounded mantissa. Units and `PluralRules` use the value
after shifting the decimal point back by the notation exponent. For example,
Russian `999999` rounds to `1 миллион дней`: `1` picks `миллион`, while
`1000000` picks `дней`. An explicit count can override the category (`mille`
in French). Some Arabic unit patterns such as `يومان` express the count without
an integer part. `formatToParts` preserves that distinction.

## What differs from experimental QuickJS?

Run the [Intl witnesses](../tests/differential/intl) with the pinned QuickJS
`6daaa0f` and `--experimental`. `number.js`, `number-rounding.js` and `plural.js`
check common behavior, including five-cent Swiss rounding, negative yen ties
and Indian digit grouping. Two files deliberately expose differences:

| Witness | hemobyte | QuickJS |
| --- | --- | --- |
| `plural-differences.js`: English ordinal 22 | `two` | `other` |
| Arabic ranges 0→1, 1→0, 1→1.0001 | `zero`, `other`, `one` | all `other` |
| English ceiling of the string `1.0000000000000001` at zero fraction digits | `other` | `one` |
| Polish `90071992547409993n` | `few` | `TypeError` |
| `number-plural-differences.js`: long French 999500 | `1 million` | `1000 mille` |
| Polish −1.5 days with `halfCeil` at zero fraction digits | `-1 dzień`, `one` | `-1 day`, `other` |
| Swedish engineering notation for −0.000123 | `−123×10^−6` | `−123E-6` |
| Polish 1.5 PLN, currency name at zero fraction digits | `2 złote polskie`, `few` | `2 zł`, `other` |
| Canadian French USD with `narrowSymbol` | `1,00 $` | `1,00 $ US` |

QuickJS `intl/pluralrules.c` converts inputs with `JS_ToFloat64`, applies a few
language-specific tests and returns `other` for every valid range. Its
`intl/numberformat.c` has a small fixed unit table and a literal `E`, and uses
the ordinary currency symbol for both `narrowSymbol` and `name`. Follow
[ECMA-402 ToIntlMathematicalValue](https://tc39.es/ecma402/#sec-tointlmathematicalvalue)
and [ResolvePluralRange](https://tc39.es/ecma402/#sec-resolvepluralrange) for
exact inputs and equal formatted endpoints. Use [UTS 35 numbers](https://unicode.org/reports/tr35/tr35-numbers.html)
for locale-dependent patterns and plural operands. ICU 78 is a useful second
comparison, but it also loses precision on some string inputs to `select`.

## Rebuilding locale data

`python3 tools/intl_number.py` checks pinned SHA-256 digests for CLDR 48.2.0
numbers and units. It generates number layouts, compact variants, currency
names and symbols, and
three widths for all 45 simple units and five dedicated compound units. Other
ratios combine the numerator with the localized per-unit pattern.
`python3 tools/intl_plural.py` generates cardinal, ordinal and range rules from CLDR
core 48.0.0. Both tools accept a directory of cached archives. The engine uses
only the generated Blood data at runtime. See the [Unicode license](unicode-license.txt).
