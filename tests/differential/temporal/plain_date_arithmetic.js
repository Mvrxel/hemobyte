const d = new Temporal.PlainDate(2000, 1, 31);
print(d.add({ months: 1, hours: 47 }).toJSON(), d.subtract("P1W").toJSON());
try { d.add({ months: 1 }, { overflow: "reject" }); } catch (e) { print(e.name); }
for (const other of ["1999-02-28", "2000-02-29", "2001-03-15"]) {
    const full = d.until(other, { largestUnit: "year" });
    print(full.years, full.months, full.days, d.add(full).equals(other));
    for (const roundingMode of ["halfEven", "ceil", "floor"]) {
        const opts = { smallestUnit: "month", roundingMode };
        print(roundingMode, d.until(other, opts).months, d.since(other, opts).months);
    }
}
