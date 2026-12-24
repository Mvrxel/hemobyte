// QuickJS 6daaa0f rejects this before print. Test262 dflt-params-template-literal-division.js expects "[)]".
const read = (x = `${/[)]/.source}`) => x;
print(read());
