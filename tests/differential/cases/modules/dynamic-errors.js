const marker = {};
function fail() { throw marker; }
try { import(fail()); } catch (e) { print('argument', e === marker); }
import({toString(){ print('convert'); throw marker; }}).catch(e => print('conversion', e === marker));
import('./not-found.mjs', { get with(){ print('getter'); throw marker; } }).catch(e => print('get', e === marker));
for (const opts of [null, 4, {with: 1}, {with: {type: 1}}]) {
    import('x', opts).catch(e => print(e.name, e.message));
}
import('./not-found.mjs').catch(e => print('missing', e.name));
import('./early-duplicate-export.mjs').catch(e => print('parse', e.name));
import('./early-missing.mjs').catch(e => print('link', e.name));
Promise.resolve().then(() => print('tick'));
print('script');
