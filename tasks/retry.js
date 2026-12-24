"use strict";
async function read(id) {
    try {
        return await readDocument(id, "old");
    } catch (error) {
        if (error.message !== "expired") throw error;
        return readDocument(id, await refresh());
    }
}
const answer = read("doc-8");
answer;
