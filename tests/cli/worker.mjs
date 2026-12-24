// Run with either build/qjs -m or build/hemobyte -m.
import { Worker, sleepAsync } from 'os';
import { gc } from 'std';

globalThis.privateValue = 42;
const w = new Worker('./worker-child.mjs');
print(Worker.parent, w instanceof Worker, w.onmessage);
const view = new Uint16Array(new ArrayBuffer(12), 2, 3);
view[1] = 321;
const data = { view, other: new Uint8Array(view.buffer), a: [1,, -0, NaN, 2n ** 89n] };
data.self = data;
data.copy = data.a;
data[27] = 'text';
data['\udc00'] = '\ud800';
w.postMessage(data);
view[1] = 123;
w.postMessage('end');
await sleepAsync(1);
const done = new Promise(resolve => {
    w.onmessage = function first(e) {
        const x = e.data;
        print(this, arguments.length, Object.keys(e), x.name, x.nested, x.value);
        print(x.self === x, x.copy === x.a, 1 in x.a, Object.is(x.a[2], -0),
              Number.isNaN(x.a[3]), x.a[4] === 2n ** 89n, x[27], x['\udc00'] === '\ud800');
        print(x.view instanceof Uint16Array, x.view.buffer === x.other.buffer,
              x.view.byteOffset, x.view.length, x.view[1], view[1]);
        w.onmessage = ({ data }) => {
            print(data, globalThis.privateValue);
            w.onmessage = null;
            resolve();
        };
        Promise.resolve().then(() => print('job'));
        gc();
    };
});
gc();
await done;
print('done', w.onmessage);
