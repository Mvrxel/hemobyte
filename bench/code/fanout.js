// A script that calls many tools at once: a limit on concurrency, retries with backoff and allSettled.
runScripts(200, i => `"use strict";
const limit = ${i % 3 + 3};
async function withRetry(call, attempts = 3) {
    for (let attempt = 1; ; attempt++) {
        try {
            return await call(attempt);
        } catch (error) {
            if (attempt === attempts || !/busy/.test(error.message)) throw error;
            await sleep(2 ** attempt * 10);
        }
    }
}
async function pool(items, work) {
    const results = new Array(items.length);
    let next = 0;
    const worker = async () => {
        while (next < items.length) {
            const at = next++;
            results[at] = await work(items[at], at);
        }
    };
    await Promise.all(Array.from({length: limit}, worker));
    return results;
}
const {files} = await listFiles("src");
const sizes = await pool(files, file => withRetry(attempt => stat(file, attempt)));
const large = files.filter((file, at) => sizes[at].bytes > 2500);
const checks = await Promise.allSettled(large.map(file => withRetry(() => lint(file), 2)));
const failed = checks.flatMap((check, at) => check.status === "rejected" ? [large[at] + ": " + check.reason.message] : []);
const problems = checks.reduce((sum, check) => sum + (check.value?.problems ?? 0), 0);
return {files: files.length, bytes: sizes.reduce((sum, {bytes}) => sum + bytes, 0), problems, failed};`, i => ({
    listFiles: root => ({ files: Array.from({ length: 24 }, (_, n) => `${root}/part${n}.js`) }),
    stat: (file, attempt) => {
        const n = Number(file.match(/\d+/)[0]);
        if ((n + i) % 6 === 0 && attempt < 2) throw new Error("busy, try again");
        return { bytes: (n * 997 + i * 31) % 5000 };
    },
    lint: file => {
        if (file.endsWith("3.js")) throw new Error("cannot parse");
        return { problems: file.length % 4 };
    },
    sleep: () => null
}));
