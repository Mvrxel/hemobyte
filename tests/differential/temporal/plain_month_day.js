const M = Temporal.PlainMonthDay;
for (const iso of ["--02-29", "1120", "0000-02-29", "20240229T2030"]) {
    const m = M.from(iso);
    print(m.toJSON(), m.monthCode, m.day, m.toString({ calendarName: "always" }));
}
const m = new M(2, 29, "iso8601", 2004);
print(m.equals(M.from(m)), m.equals("02-29"), m.toString({ calendarName: "critical" }));
print(m.toPlainDate({ year: 1900 }).toJSON(), m.with({ year: 2100 }).toJSON(), M.from({ month: 15, day: 40 }).toJSON());
for (const fail of [() => m.with({ calendar: "iso8601" }), () => M.from("--13-30"),
    () => M.from({ monthCode: "M02", year: 2100, day: 29 }, { overflow: "reject" }), () => m.toPlainDate({})]) {
    try { fail(); } catch (e) { print(e.name); }
}
