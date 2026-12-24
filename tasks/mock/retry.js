const readDocument = tool("readDocument", async (id, token) => {
    if (token !== "fresh") throw new Error("expired");
    return {id, revision: 14};
});
const refresh = tool("refresh", async () => {
    write("session", "fresh");
    return store.session;
});
