// Both QuickJS and the shell: due timers, jobs, partial reads, persistent readiness and EOF.
import * as os from 'os';
import { gc } from 'std';

const [r, w] = os.pipe();
const src = new Uint8Array([99, 4, 0, 8, 98]);
const dst = new Uint8Array([1, 1, 1, 1, 1]);
let at = 1;
const done = new Promise(resolve => {
    os.setReadHandler(r, function () {
        const n = os.read(r, dst.buffer, at, at === 1 ? 1 : dst.length - at);
        print('read', n, dst.join(','));
        at += n;
        if (n === 0) {
            os.setReadHandler(r, null);
            resolve(os.close(r));
        }
    });
});
os.setWriteHandler(w, function () {
    print('write', this, arguments.length, os.write(w, src.buffer, '1', 3.9));
    print('close', os.setWriteHandler(w, null), os.close(w));
    Promise.resolve().then(() => print('after write'));
});
os.setTimeout(() => print('timer'), 0);
Promise.resolve().then(() => print('job'));
gc();
print('done', await done);
