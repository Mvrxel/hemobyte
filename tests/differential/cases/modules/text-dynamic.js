const path = './counter.mjs';
const attrs = {type: 'text'};
const first = import(path, {with: attrs});
attrs.type = 'json';
first.then(async ns => {
    print(ns.default.includes('counter evaluated'));
    const next = await import(path, {with: {type: 'text'}});
    print(ns === next, Object.keys(next).join(','));
    const script = await import(path);
    print(script !== ns, typeof script.default);
});
