const GROUP = "moreno family";
const MY_ZONE = "Europe/Madrid";
// Madrid is on winter time (UTC+1) on 15 November.
const MIDNIGHT_IN_MADRID = Date.parse("2026-11-15T00:00:00+01:00");
const DEFAULT_QUIET = { from: "22:00", to: "08:00" };

const { groups } = await tools.listGroups({});
const clean = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();
const exact = groups.filter((g) => clean(g.name) === GROUP);
const matches = (exact.length ? exact : groups.filter((g) => clean(g.name).includes(GROUP))).sort(
  (a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)
);
if (matches.length === 0) {
  return { problem: 'There is no group called "Moreno family".', groups: groups.map((g) => g.name) };
}
const group = matches[0];

const profiles = await Promise.all(group.memberIds.map((userId) => tools.getProfile({ userId })));

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const people = profiles.map((p) => {
  const timeZone = p.isMe ? MY_ZONE : p.timeZone;
  const quiet = p.quietHours ?? DEFAULT_QUIET;
  return {
    name: p.name,
    isMe: p.isMe,
    city: p.city,
    timeZone,
    quiet,
    assumed: p.quietHours === null,
    quietFrom: toMinutes(quiet.from),
    quietTo: toMinutes(quiet.to),
    clock: new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
  };
});

const localTime = (person, timestamp) => {
  const parts = Object.fromEntries(
    person.clock.formatToParts(new Date(timestamp)).map((part) => [part.type, part.value])
  );
  return { weekday: parts.weekday, time: `${parts.hour}:${parts.minute}` };
};

const isQuietAt = (person, minute) =>
  person.quietFrom <= person.quietTo
    ? minute >= person.quietFrom && minute < person.quietTo
    : minute >= person.quietFrom || minute < person.quietTo;

// Checks every minute of the call. It may end exactly when the quiet hours begin.
const isDisturbed = (person, start) => {
  const first = toMinutes(localTime(person, start).time);
  for (let i = 0; i < 60; i++) {
    if (isQuietAt(person, (first + i) % 1440)) return true;
  }
  return false;
};

const hours = Array.from({ length: 24 }, (_, hour) => {
  const start = MIDNIGHT_IN_MADRID + hour * 3600000;
  return {
    madrid: `${String(hour).padStart(2, "0")}:00`,
    others: people
      .filter((p) => !p.isMe)
      .map((p) => {
        const { weekday, time } = localTime(p, start);
        return { name: p.name, city: p.city, localTime: `${weekday} ${time}` };
      }),
    inQuietHoursOf: people.filter((p) => isDisturbed(p, start)).map((p) => p.name),
  };
});

const possible = hours.filter((h) => h.inQuietHoursOf.length === 0);

return {
  group: group.name,
  ...(matches.length > 1 ? { otherGroupsWithThatName: matches.slice(1).map((g) => g.name) } : {}),
  date: "Sunday 15 November 2026",
  possibleStarts: possible.map(({ madrid, others }) => ({ madrid, others })),
  // Only if nothing works: the hours that disturb the fewest people.
  ...(possible.length === 0
    ? {
        closestStarts: [...hours]
          .sort((a, b) => a.inQuietHoursOf.length - b.inQuietHoursOf.length)
          .slice(0, 5),
      }
    : {}),
  members: people.map((p) => ({
    name: p.name,
    isMe: p.isMe,
    timeZone: p.timeZone,
    quietHours: `${p.quiet.from}-${p.quiet.to}`,
    quietHoursAssumed: p.assumed,
  })),
};
