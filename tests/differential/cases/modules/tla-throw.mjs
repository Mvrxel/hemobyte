print('start once');
await 0;
Promise.resolve().then(() => print('early peer')).then(() => print('late peer'));
throw new TypeError('after await');
