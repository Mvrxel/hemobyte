const readDocument = tool("readDocument", async (id, token) => {
    if (token !== "fresh") throw new Error("expired");
    return {id, revision: 14};
});
const refresh = tool("refresh", async () => {
    write("session", "fresh");
    return store.session;
});

async function read(id) {
    try {
        return await readDocument(id, "old");
    } catch (error) {
        if (error.message !== "expired") throw error;
        return readDocument(id, await refresh());
    }
}
read("doc-8").then(complete);
