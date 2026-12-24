import('./not-found.mjs').catch(e => print('missing', e.name));
import('../cases/modules/early-duplicate-export.mjs').catch(e => print('parse', e.name));
import('../cases/modules/early-missing.mjs').catch(e => print('link', e.name));
Promise.resolve().then(() => print('tick')).then(() => print('tick2'));
print('script');
