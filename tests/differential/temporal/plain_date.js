const D = Temporal.PlainDate;
for (const iso of ["-271821-04-19", "0000-02-29", "2000-01-01", "2019-12-30", "+275760-09-13"]) {
    const d = D.from(iso);
    print(d.toJSON(), d.dayOfYear, d.dayOfWeek, d.weekOfYear, d.yearOfWeek, d.daysInYear, d.daysInMonth);
}
const log = [];
const fields = new Proxy({ year: 2020, monthCode: { toString() { log.push("code"); return "M02"; } }, day: 31 },
    { get(obj, key) { log.push(key); return obj[key]; } });
const d = D.from(fields, { get overflow() { log.push("overflow"); return "constrain"; } });
print(log.join(), d.toString({ calendarName: "critical" }), d.with({ year: 2021 }).toJSON());
Object.defineProperty(d, "year", { get() { throw 42; } });
print(d.equals("20200229T235960+0100"), D.compare(D.from(d), "2020-03-01"));
for (const fail of [() => d.with({ month: 1, monthCode: "M03" }), () => D.from({ month: 3 }),
    () => D.from("2000-01-01T12:00Z"), () => D.prototype.toString.call(Object.create(d))]) {
    try { fail(); } catch (e) { print(e.name); }
}
