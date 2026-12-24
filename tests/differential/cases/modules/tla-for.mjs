for await (const value of [Promise.resolve(1), 2, 3]) {
    print(value, import.meta.main);
    if (value === 2) break;
}
