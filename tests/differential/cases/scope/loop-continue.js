// QuickJS 6daaa0f: 3 3 3. Test262 scope-body-lex-boundary-continue.js: 0 1 2.
let read = [];
for (let i = 0; i < 3; ++i) {
    read[i] = () => i;
    continue;
}
print(read[0](), read[1](), read[2]());
