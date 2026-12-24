let first;
let path = './counter.mjs';
const p = import(path, (path = 'other', {with: {}}));
print(p instanceof Promise);
p.then(ns => { first = ns; print('first', ns.default()); });
import('./counter.mjs',).then(ns => print('second', ns === first, ns.read()));
Promise.resolve().then(() => print('tick')).then(() => print('tick2'));
print('script');
