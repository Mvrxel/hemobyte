// Create eight fresh contexts one after another. Each is a worker that loads this file into a new
// runtime with its own globals, answers one message and ends. hemobyte allows eight per process.
import("os").catch(() => import("qjs:os")).then(({ Worker }) => {
    const parent = Worker.parent;
    if (parent) {
        parent.onmessage = ({ data }) => {
            globalThis.count = (globalThis.count ?? 0) + data;
            parent.postMessage(globalThis.count * 2);
            parent.onmessage = null;
        };
        return;
    }
    let started = 0, sum = 0;
    function next() {
        const worker = new Worker("./context.js");
        worker.onmessage = ({ data }) => {
            sum += data;
            worker.onmessage = null;
            if (started < 8) next();
            else print(started + " " + sum);
        };
        worker.postMessage(++started);
    }
    next();
});
