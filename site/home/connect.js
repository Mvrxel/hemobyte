export async function connect(worker, module) {
    const pending = new Map();
    let id = 0;
    const call = (method, ...args) =>
        new Promise((resolve, reject) => {
            pending.set(++id, { resolve, reject });
            worker.postMessage({ id, method, args });
        });
    worker.onerror = (event) => {
        for (const request of pending.values()) request.reject(new Error(event.message));
        pending.clear();
    };
    worker.onmessage = ({ data: { id, value, error } }) => {
        const request = pending.get(id);
        pending.delete(id);
        if (error) request.reject(new Error(error));
        else request.resolve(value);
    };
    await call('init', module);
    return call;
}
