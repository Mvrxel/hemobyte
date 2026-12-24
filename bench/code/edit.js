// A script that edits a project: search the files, rewrite matches, check the result and report a patch.
const body = n => `import { log } from "./log";

export function handler${n}(request) {
    const user = getUser(request.id, ${n});
    log("handler${n}", user);
    // TODO: remove getUser(legacy)
    return getUser(user.parent, ${n % 3 ? "true" : "false"}) || null;
}
`;
runScripts(260, i => `"use strict";
const pattern = /\\bgetUser\\(([^,()]+),\\s*([^()]+)\\)/g;
const {paths} = await grep("getUser(");
const changes = [];
for (const path of paths) {
    const before = await readFile(path);
    let count = 0;
    const after = before.split("\\n").map(line => line.trim().startsWith("//") ? line : line.replace(pattern, (_, id, flag) => {
        count++;
        return \`await users.find({ id: \${id.trim()}, strict: \${flag} })\`;
    })).join("\\n").replace(/export function (\\w+)/, "export async function $1");
    if (after === before) continue;
    await writeFile(path, after);
    const old = before.split("\\n"), patch = after.split("\\n").flatMap((line, at) => line === old[at] ? [] : ["-" + old[at], "+" + line]);
    changes.push({path, count, patch: patch.length});
}
const {failures} = await runTests(changes.map(change => change.path));
if (failures.length) throw new Error("tests failed: " + failures.join());
return {changed: changes.length, replaced: changes.reduce((sum, change) => sum + change.count, 0), last: changes.at(-1), run: ${i}};`, i => {
    const files = new Map(Array.from({ length: 7 }, (_, n) => [`src/handler${n + i % 5}.js`, body(n + i % 5)]));
    return {
        grep: text => ({ paths: [...files].filter(([, source]) => source.includes(text)).map(([path]) => path) }),
        readFile: path => files.get(path),
        writeFile: (path, text) => { files.set(path, text); },
        runTests: paths => ({ failures: paths.filter(path => !files.get(path).includes("await users.find")) })
    };
});
