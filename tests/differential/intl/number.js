const show = (locale, options, ...values) => {
  const f = new Intl.NumberFormat(locale, options);
  print(locale, JSON.stringify(options), values.map(x => f.format(x)).join(" | "));
};
const parts = list => list.map(p => p.type + ":" + p.value + (p.source ? "/" + p.source : "")).join(" ");
const attempt = f => { try { return String(f()); } catch (e) { return e.name; } };

for (const locale of ["en-US", "de", "fr", "hi", "ja"]) show(locale, {}, 0, -1234.5, 1234567.891, 0.0005, NaN, Infinity);
show("en-US", { maximumFractionDigits: 20 }, "12345678901234567890.123456789", 2n ** 70n, "  7  ");
show("en-US", { style: "currency", currency: "USD" }, 1234.5, -0.005, 1e21);
show("de", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }, 1234.56, -1);
show("ja", { style: "currency", currency: "JPY" }, 1234.5, -1);
show("en-US", { style: "currency", currency: "USD", currencySign: "accounting" }, -1234.5, 1);
show("en-US", { style: "percent", maximumFractionDigits: 1 }, 0.1234, -2);
show("en-US", { style: "unit", unit: "kilometer-per-hour" }, 1, 1234.5);
show("en-US", { style: "unit", unit: "day", unitDisplay: "long" }, 1, 2);
show("en-US", { notation: "compact" }, 999, 1234, 15600, 1e6, 123456789, 1e15);
show("en-US", { notation: "compact", compactDisplay: "long" }, 1234, 5e9);
show("en-US", { notation: "scientific" }, 123456, 0.00012);
show("en-US", { notation: "engineering" }, 123456, 0.00012);
show("en-US", { useGrouping: "min2" }, 1234, 12345);
show("en-US", { signDisplay: "exceptZero" }, 1, 0, -1);
show("en-US", { minimumIntegerDigits: 4, useGrouping: false }, 7, 12345);
show("en-US", { minimumSignificantDigits: 3, maximumSignificantDigits: 5 }, 1, 123456, 0.0123456);
show("en-US", { roundingIncrement: 5, minimumFractionDigits: 2, maximumFractionDigits: 2 }, 1.07, 1.08, 1.025);
for (const roundingMode of ["ceil", "floor", "expand", "trunc", "halfCeil", "halfFloor", "halfExpand", "halfTrunc", "halfEven"])
  show("en-US", { roundingMode, maximumFractionDigits: 0 }, 1.5, 2.5, -1.5, -2.5, 1.2);

const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
print(parts(price.formatToParts(-1234.5)));
print(price.formatRange(1, 5), price.formatRange(1, 1), new Intl.NumberFormat("en-US").formatRange(1, 5));
print(parts(price.formatRangeToParts(1, 5)));
print(JSON.stringify(new Intl.NumberFormat("de-u-nu-latn", { style: "percent", maximumFractionDigits: 1 }).resolvedOptions()));
print(JSON.stringify(price.resolvedOptions()));
print([1, 2].map(new Intl.NumberFormat("de", { minimumFractionDigits: 1 }).format).join());

print((1234567.891).toLocaleString("de-DE"), (12345678901234567890n).toLocaleString("en-IN"));
print((0.256).toLocaleString("en-US", { style: "percent" }), Object(-5n).toLocaleString(), (1e21).toLocaleString());
for (const f of [
  () => new Intl.NumberFormat("en", { style: "currency" }), () => new Intl.NumberFormat("en", { currency: "US" }),
  () => new Intl.NumberFormat("en", { maximumFractionDigits: 101 }), () => new Intl.NumberFormat("en", { unit: "parsec" }),
  () => new Intl.NumberFormat("en", { roundingIncrement: 3 }), () => price.formatRange(1), () => price.formatRange(NaN, 1),
  () => price.format(Symbol()), () => (1).toLocaleString("x_y"), () => Number.prototype.toLocaleString.call("1"),
  () => BigInt.prototype.toLocaleString.call(1),
]) print(attempt(f));
