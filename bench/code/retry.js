// tasks/retry.js: a rejected call is caught, the session refreshed and the read repeated.
runScripts(2400, i => `"use strict";
async function read(id) {
    try {
        return await readDocument(id, "old");
    } catch (error) {
        if (error.message !== "expired") throw error;
        return readDocument(id, await refresh());
    }
}
const answer = read("doc-${i}");
return answer;`, i => {
    let session = "old";
    return {
        readDocument: (id, token) => {
            if (token !== "fresh" || session !== token) throw new Error("expired");
            return { id, revision: i % 14 };
        },
        refresh: () => session = "fresh"
    };
});
