print('leaf start');
export let n = await Promise.resolve(4);
export const bump = () => ++n;
Promise.resolve().then(() => print('peer')).then(() => print('peer2'));
print('leaf end');
({get then() { print('unexpected implicit await'); }});
