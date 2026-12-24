try { (1).toString(4294967298); } catch (e) { print(e.name); }
try { (NaN).toString(1); } catch (e) { print(e.name); }
try { (Infinity).toFixed(101); } catch (e) { print(e.name); }
try { (1).toExponential(-1); } catch (e) { print(e.name); }
try { (0).toPrecision(0); } catch (e) { print(e.name); }
print((2.5).toFixed(-0.9), (2.5).toFixed(NaN), (2.5).toPrecision(1.9));
