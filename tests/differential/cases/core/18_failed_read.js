// An assignment whose right side is not initialized yet leaves its target alone.
function f(a) { try { a = c; let c = 2; (() => c); } catch (e) { print(e.name); } print(a, typeof a, a === undefined, a == null); return a; }
f(1);
function g(a) { try { { a = c + 1; let c; (() => c); } } catch (e) {} print(a); try { print(a + 1); } catch (e) { print("then", e.name, e.message); } }
g(1);
function h(a) { try { a = k; } catch (e) {} print(a); } h(1); let k = 1;
function m(a) { const inner = () => { try { a = c; } catch (e) {} print(a); }; inner(); let c = 1; } m(1);
{ let b = 1; try { b = z; let y; { } } catch (e) {} print(b); let z = 1; (() => z); }
