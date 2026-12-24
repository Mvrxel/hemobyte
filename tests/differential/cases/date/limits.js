for (const t of [-8640000000000000, -8639999999999000, -62198755200000, -62167219200000,
                 -60841756800000, -1000, 0, 253402300800000, 8639999999999000, 8640000000000000]) {
    const d = new Date(t);
    for (const s of [d.toString(), d.toUTCString(), d.toISOString()])
        print(s, Date.parse(s) === t, +new Date(s) === t);
}
for (const s of ["19 Apr -271821 23:59:59.999 GMT-00:01", "20 Apr -271821 00:00:00 GMT+00:01",
                 "13 Sep 275760 00:00:00.001 GMT+00:01", "13 Sep 275760 00:00:00 GMT-00:01"])
    print(s, Date.parse(s), +new Date(s));
for (const ms of [-1, 0, 1]) {
    for (const t of [Date.UTC(-271821, 3, 20, 0, 0, 0, ms), Date.UTC(275760, 8, 13, 0, 0, 0, ms)]) {
        const d = new Date(t);
        print(t, d.toJSON(), d.getTimezoneOffset(), d.setUTCMilliseconds(-1), d.setUTCFullYear(1970));
    }
}
