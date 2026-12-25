const GROUP_NAME = "Donaukanal Singers: everyone";

const [{ events }, { groups }] = await Promise.all([
  tools.listEvents({ from: "2026-10-01", to: "2026-10-31" }),
  tools.listGroups({}),
]);

// Date and time on the clock at the venue.
const localParts = (iso, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type) => parts.find((part) => part.type === type).value;
  return {
    weekday: get("weekday"),
    day: Number(get("day")),
    month: Number(get("month")),
    time: `${get("hour")}:${get("minute")}`,
  };
};

const rehearsals = events
  .filter((event) => event.type === "rehearsal")
  .map((event) => ({
    event,
    start: localParts(event.startUtc, event.timeZone),
    end: localParts(event.endUtc, event.timeZone),
    cancelled: event.status === "cancelled",
  }))
  .filter(({ start }) => start.month === 10)
  .sort((a, b) => Date.parse(a.event.startUtc) - Date.parse(b.event.startUtc));

const lines = rehearsals.map(({ event, start, end, cancelled }) => {
  const line = `${start.weekday} ${start.day} Oct, ${start.time}–${end.time}, ${event.venue.name.trim()}`;
  return cancelled ? `${line} – CANCELLED` : line;
});

// The Saturday people should answer about: still on, and after the 11 October deadline if there is a choice.
const saturdays = rehearsals.filter(({ start, cancelled }) => start.weekday === "Sat" && !cancelled);
const laterSaturdays = saturdays.filter(({ start }) => start.day > 11);
const saturdayDays = [
  ...new Set((laterSaturdays.length > 0 ? laterSaturdays : saturdays).map(({ start }) => `${start.day} October`)),
];
const saturdayText =
  saturdayDays.length === 1
    ? `the Saturday rehearsal on ${saturdayDays[0]}`
    : `the Saturday rehearsals (${saturdayDays.join(", ")})`;

const notes = rehearsals
  .filter(({ event }) => event.internalNote)
  .map(({ event, start }) => ({ date: `${start.weekday} ${start.day} Oct`, note: event.internalNote }));

if (rehearsals.length === 0) {
  return { posted: false, problem: "There are no rehearsals in the calendar for October." };
}
if (saturdayDays.length === 0) {
  return {
    posted: false,
    problem: "No Saturday rehearsal is going ahead in October, so the closing question would make no sense.",
    lines,
    internalNotes: notes,
  };
}

const text = [
  "Hello everyone,",
  "Here are our rehearsals in October:",
  lines.join("\n"),
  `Please tell me by 11 October if you can't make ${saturdayText}. Thank you!`,
].join("\n\n");

const matches = groups.filter((group) => group.name.trim().toLowerCase() === GROUP_NAME.toLowerCase());
if (matches.length !== 1 || !matches[0].canPost) {
  return {
    posted: false,
    problem:
      matches.length === 0
        ? `Found no group called "${GROUP_NAME}".`
        : matches.length > 1
          ? `Found more than one group called "${GROUP_NAME}".`
          : `Only administrators may write in "${GROUP_NAME}".`,
    groups: (matches.length > 0 ? matches : groups).map(({ name, memberCount, canPost }) => ({
      name,
      memberCount,
      canPost,
    })),
    text,
    internalNotes: notes,
  };
}

const [group] = matches;
try {
  const { postedAt } = await tools.postMessage({ groupId: group.id, text });
  return { posted: true, postedAt, group: group.name, memberCount: group.memberCount, text, internalNotes: notes };
} catch (error) {
  return { posted: false, problem: `Posting failed: ${error.message}`, group: group.name, text, internalNotes: notes };
}
