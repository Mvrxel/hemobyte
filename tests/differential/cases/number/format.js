print((-255).toString(16), (35).toString(36.9), (0.5).toString(2), (-0).toString());
print((2.5).toFixed(), (-1.25).toFixed(1), (1.005).toFixed(2.9), (1e21).toFixed(2));
print((1234).toExponential(), (1234).toExponential(0), (0).toExponential(3));
print((0.000001).toPrecision(2), (1e-7).toPrecision(2), (1234).toPrecision(undefined));
print((1234.567).toLocaleString("de-DE"), (NaN).toExponential(-1), (Infinity).toPrecision(101));
print((1).toFixed(100).length, (1).toExponential(100).length, (1).toPrecision(100).length);
