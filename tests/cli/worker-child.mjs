import { Worker, sleepAsync } from 'os';
import { gc } from 'std';

const parent = Worker.parent;
const value = globalThis.privateValue;
globalThis.privateValue = 17;
let nested;
try { new Worker('./worker-child.mjs'); } catch (e) { nested = e.name; }
await sleepAsync(1);
parent.onmessage = ({ data }) => {
    if (data === 'end') {
        parent.postMessage('end');
        parent.onmessage = null;
        return;
    }
    data.name = parent instanceof Worker;
    data.nested = nested;
    data.value = value;
    data.view[1]++;
    gc();
    parent.postMessage(data);
};
gc();
