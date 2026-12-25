const MEET_BEFORE = 45;
const END_AFTER = 90;

// Local times are shifted as plain clock times, so no time zone gets involved.
const shift = (date, time, minutes) => {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute + minutes)).toISOString().slice(0, 16);
};
const withoutAgeGroup = (name) => name.trim().replace(/\s+(?:u|under)[\s-]*\d+s?$/i, "");
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// 1. The under-12s and their fixtures.
const { teams } = await tools.listMyTeams({});
const under12 = teams.filter((t) => /(^|\D)12(\D|$)/.test(t.ageGroup) || /\bu12s?\b/i.test(t.name));
if (under12.length !== 1) {
  return {
    nothingChanged: true,
    reason: under12.length === 0 ? "No under-12 team found on the league website." : "More than one under-12 team found.",
    teams: teams.map((t) => ({ name: t.name, ageGroup: t.ageGroup, league: t.league })),
  };
}
const team = under12[0];
const { season, fixtures } = await tools.listFixtures({ teamId: team.id });

const matches = [];
const noDateYet = [];
const problems = [];
for (const fixture of fixtures) {
  const isHome = same(fixture.homeTeam, team.name);
  if (!isHome && !same(fixture.awayTeam, team.name)) {
    problems.push({ match: `${fixture.homeTeam} v ${fixture.awayTeam}`, date: fixture.date, problem: `${team.name} is not one of the two teams` });
    continue;
  }
  const opponent = withoutAgeGroup(isHome ? fixture.awayTeam : fixture.homeTeam);
  const title = `U12 v ${opponent} (${isHome ? "home" : "away"})`;
  if (fixture.date === null || fixture.kickOff === null) {
    noDateYet.push({ title, matchday: fixture.matchday, date: fixture.date, status: fixture.status });
    continue;
  }
  matches.push({
    title,
    opponent,
    date: fixture.date,
    kickOff: fixture.kickOff,
    start: shift(fixture.date, fixture.kickOff, -MEET_BEFORE),
    end: shift(fixture.date, fixture.kickOff, END_AFTER),
    location: [fixture.ground.name, fixture.ground.address].filter(Boolean).join(", "),
  });
}
matches.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

if (matches.length === 0) {
  return { nothingChanged: true, reason: "No fixture has a date yet.", team: team.name, season, noDateYet, problems };
}

// 2. What is already in the calendar on those days.
const { events } = await tools.listEvents({ from: matches[0].date, to: matches[matches.length - 1].date });
const mentions = (event, match) => event.title.toLowerCase().includes(match.opponent.toLowerCase());
const findExisting = (match) => {
  const thatDay = events.filter((e) => e.start.slice(0, 10) === match.date);
  const typedAsMatch = thatDay.filter((e) => e.type === "match");
  return (
    typedAsMatch.find((e) => mentions(e, match)) ??
    typedAsMatch[0] ??
    thatDay.find((e) => e.type === "other" && mentions(e, match))
  );
};

// 3. Add the missing matches and correct wrong times.
const added = [];
const changed = [];
const alreadyRight = [];
for (const match of matches) {
  const existing = findExisting(match);
  try {
    if (!existing) {
      await tools.createEvent({
        title: match.title,
        type: "match",
        start: match.start,
        end: match.end,
        location: match.location,
      });
      added.push({ title: match.title, kickOff: match.kickOff, start: match.start, end: match.end, location: match.location });
      continue;
    }

    const before = { start: existing.start.slice(0, 16), end: existing.end.slice(0, 16) };
    if (before.start === match.start && before.end === match.end) {
      alreadyRight.push({ title: existing.title, fixture: match.title, start: match.start });
      continue;
    }
    await tools.updateEvent({ eventId: existing.id, start: match.start, end: match.end });
    changed.push({
      title: existing.title,
      fixture: match.title,
      kickOff: match.kickOff,
      before,
      after: { start: match.start, end: match.end },
    });
  } catch (error) {
    problems.push({ match: match.title, date: match.date, problem: `Could not ${existing ? "correct" : "add"} it: ${error.message}` });
  }
}

const matchDays = new Set(matches.map((m) => m.date));
return {
  team: team.name,
  season,
  added,
  changed,
  alreadyRight,
  noDateYet,
  // Matches in the calendar on days without a fixture, for example one that was postponed. Left alone.
  calendarMatchesWithoutFixture: events
    .filter((e) => e.type === "match" && !matchDays.has(e.start.slice(0, 10)))
    .map((e) => ({ title: e.title, start: e.start })),
  problems,
};
