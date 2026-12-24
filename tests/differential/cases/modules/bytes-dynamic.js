const path = './early-nested.mjs';
const attrs = {type: 'bytes'};
const first = import(path, {with: attrs});
attrs.type = 'text';
first.then(async ns => {
    print(ns.default.slice(0, 5).join(','), ns.default.buffer.immutable);
    try { await import(path); } catch (e) { print('script', e.name); }
    try { await import(path, {with: {type: 'json'}}); } catch (e) { print('json', e.name); }
    const text = await import(path, {with: attrs});
    const again = await import(path, {with: {type: 'bytes'}});
    print(text.default.startsWith('print'), ns === again, ns.default === again.default);
});
