const HOUR = 60 * 60 * 1000;
const LONDON = "Europe/London";
const days = ["2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18"];

// Compare names without accents, so that "Zielinski" also finds "Zieliński".
const plain = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ł/g, "l").trim();

const pick = (list, words) => {
  const hits = list.filter((x) => words.every((w) => plain(x.name).includes(w)));
  const exact = hits.filter((x) => plain(x.name) === words.join(" "));
  return exact.length ? exact : hits;
};

const findColleague = async (first, last) => {
  const results = await Promise.all([first, last].map((name) => tools.searchColleagues({ name })));
  const byId = new Map(results.flatMap((r) => r.colleagues).map((c) => [c.id, c]));
  return pick([...byId.values()], [plain(first), plain(last)]);
};

const [me, priyas, tomaszes, accountSearch] = await Promise.all([
  tools.getMyProfile({}),
  findColleague("Priya", "Nair"),
  findColleague("Tomasz", "Zielinski"),
  tools.searchAccounts({ name: "Nordhavn" }),
]);
const hospitals = pick(accountSearch.accounts, ["nordhavn", "regionshospital"]);

if (priyas.length !== 1 || tomaszes.length !== 1 || hospitals.length !== 1) {
  const people = (list) => list.map((c) => ({ name: c.name, jobTitle: c.jobTitle, office: c.office }));
  return {
    problem: "Could not find exactly one match for everybody",
    priyaNair: people(priyas),
    tomaszZielinski: people(tomaszes),
    hospital: (hospitals.length ? hospitals : accountSearch.accounts).map((a) => ({ name: a.name, city: a.city })),
  };
}

const hospital = hospitals[0];
const team = [me, priyas[0], tomaszes[0]];

const wallClock = (ms, timeZone) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      weekday: "long",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value])
  );

const offsetAt = (ms, timeZone) => {
  const p = wallClock(ms, timeZone);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - ms;
};

const toUtc = (date, time, timeZone) => {
  const asUtc = Date.parse(`${date}T${time}:00Z`);
  const guess = asUtc - offsetAt(asUtc, timeZone);
  return asUtc - offsetAt(guess, timeZone);
};

const calendars = await Promise.all(
  team.map((p) =>
    tools.listCalendarEvents({ colleagueId: p.id, from: "2026-09-14T00:00:00Z", to: "2026-09-19T00:00:00Z" })
  )
);

const blocks = calendars
  .flatMap(({ events }, i) =>
    events
      .filter((e) => e.showAs === "busy" || e.showAs === "outOfOffice")
      .map((e) =>
        e.allDay
          ? { start: toUtc(e.start, "00:00", team[i].timeZone), end: toUtc(e.end, "00:00", team[i].timeZone) }
          : { start: Date.parse(e.start), end: Date.parse(e.end) }
      )
  )
  .filter((b) => b.end > b.start)
  .sort((a, b) => a.start - b.start);

const show = (start, end, timeZone) => {
  const s = wallClock(start, timeZone);
  const e = wallClock(end, timeZone);
  return `${s.weekday} ${s.year}-${s.month}-${s.day}, ${s.hour}:${s.minute} to ${e.hour}:${e.minute}`;
};

for (const day of days) {
  const windowStart = Math.max(toUtc(day, "09:00", LONDON), toUtc(day, "09:00", hospital.timeZone));
  const windowEnd = Math.min(toUtc(day, "17:00", LONDON), toUtc(day, "15:00", hospital.timeZone));

  let start = windowStart;
  let freeUntil = windowEnd;
  for (const b of blocks) {
    if (b.end <= start) continue;
    if (b.start - start >= HOUR) {
      freeUntil = Math.min(windowEnd, b.start);
      break;
    }
    start = b.end;
  }

  if (start + HOUR <= windowEnd) {
    const end = start + HOUR;
    return {
      found: true,
      londonTime: show(start, end, LONDON),
      hospitalTime: show(start, end, hospital.timeZone),
      hospital: { name: hospital.name, city: hospital.city, timeZone: hospital.timeZone },
      team: team.map((p) => ({ name: p.name, timeZone: p.timeZone, localTime: show(start, end, p.timeZone) })),
      everyoneFreeUntilLondonTime: show(start, freeUntil, LONDON),
    };
  }
}

return {
  found: false,
  reason: "No common free hour from Monday 14 to Friday 18 September inside both time limits",
  hospital: { name: hospital.name, timeZone: hospital.timeZone },
  team: team.map((p) => p.name),
};
