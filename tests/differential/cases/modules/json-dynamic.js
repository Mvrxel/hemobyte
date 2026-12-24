const path = './json-data.json';
const attributes = {type: 'json', [Symbol()]: 123};
Object.defineProperty(attributes, 'extra', {get() { throw 1; }});
const p = import(path, {get with() { print('with'); return attributes; }});
attributes.type = 'other';
const marker = {};
const bad = {extra: 'x', get type() { print('type'); throw marker; }};
import(path, {with: bad}).catch(e => print('getter', e === marker));
import(path, {with: {extra: 'x'}}).catch(e => print('key', e.name, e.message));
import(path, {with: attributes}).catch(e => print('type', e.name, e.message));
import('./counter.mjs', {with: {type: 'json'}}).catch(e => print('format', e.name));
Promise.resolve().then(() => print('tick'));
JSON.parse = () => { throw 2; };
Promise.all([p, import(path, {with: {type: 'json'}}), import(path, {with: Object.create({type: 'json'})})])
    .then(([a, b, c]) => print(a === b, a !== c, a.default.n, c.default.n));
