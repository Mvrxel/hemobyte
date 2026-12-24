const y = new Temporal.PlainYearMonth(2020, 3);
for (const delta of ["P11M", "P2Y3M", "P1M1D", "PT1H"]) {
    try { print(delta, y.add(delta).toJSON(), y.subtract(delta).toJSON()); } catch (e) { print(e.name); }
}
for (const other of ["2019-08", "2021-02", "2021-09"]) {
    const diff = y.until(other);
    print(diff.years, diff.months, y.since(other, { largestUnit: "month" }).months,
        y.until(other, { smallestUnit: "year", roundingMode: "halfEven" }).years);
}
