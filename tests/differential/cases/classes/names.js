class C { static self() { return C; } static change() { C = 2; } }
let saved = C;
C = 1;
print(saved.self() === saved, C);
try { saved.change(); } catch (e) { print(e.name); }
let X = class Inner { static self() { return Inner; } };
print(X.name, X.self() === X, typeof Inner);
try { let A = class X extends X {}; } catch (e) { print(e.name); }
try { class Y { [Y]() {} } } catch (e) { print(e.name); }
let Z = class { static self() { return Z; } };
let old = Z;
Z = 7;
print(old.name, old.self());
