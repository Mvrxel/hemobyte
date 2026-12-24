const Y = Temporal.PlainYearMonth;
for (const iso of ["-271821-04", "000002", "1900-02", "20240229T2030", "+275760-09"]) {
    const y = Y.from(iso);
    print(y.toJSON(), y.monthCode, y.daysInMonth, y.inLeapYear, y.toString({ calendarName: "always" }));
}
const y = new Y(2020, 2, "ISO8601", 29);
print(y.equals(Y.from(y)), y.equals("2020-02"), Y.compare(y, "2020-02"), y.toString({ calendarName: "critical" }));
const fields = { year: 2020, month: 13, get day() { throw 42; } };
print(Y.from(fields).toJSON(), y.with({ monthCode: "M12" }).toJSON(), y.toPlainDate({ day: 31 }).toJSON());
for (const fail of [() => Y.from(fields, { overflow: "reject" }), () => Y.from("-000000-02"),
    () => y.with({ day: 2 }), () => y.toPlainDate({})]) {
    try { fail(); } catch (e) { print(e.name); }
}
