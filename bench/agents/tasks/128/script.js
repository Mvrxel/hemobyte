const { meetings } = await tools.findMeetings({});
const onThe24th = meetings.filter((meeting) => meeting.startsAt.startsWith("2026-04-24"));
const meeting = onThe24th.find((m) => /annual\s+general|\bAGM\b/i.test(m.title)) ?? (onThe24th.length === 1 ? onThe24th[0] : undefined);
if (!meeting) {
  return {
    problem: "No Annual General Meeting found on 24 April 2026.",
    meetings: meetings.map(({ title, startsAt }) => ({ title, startsAt })),
  };
}

const { versions } = await tools.listAgendaVersions({ meetingId: meeting.id });
const newest = (list) => list.reduce((best, v) => (!best || v.version > best.version ? v : best), undefined);
const petras = newest(versions.filter((v) => /petra/i.test(v.savedBy)));
const mailed = versions
  .filter((v) => v.sentToMembersAt !== null)
  .reduce((best, v) => (!best || Date.parse(v.sentToMembersAt) > Date.parse(best.sentToMembersAt) ? v : best), undefined);
if (!petras || !mailed) {
  return {
    problem: !petras ? "Petra has not saved a version of this agenda." : "No version of this agenda was mailed to the members.",
    meeting,
    versions,
  };
}

// Spacing and capital letters do not count when two texts are compared.
const key = (text) => (text ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, "");

const parse = (text) => {
  const points = [];
  const otherLines = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const match = line.match(/^[-*•\s]*(\d{1,2}) ?: ?(\d{2})(?!\d)\s*(?:[-–—:]\s*)?(.+)$/);
    if (!match) {
      otherLines.push(line);
      continue;
    }
    const withSpeaker = match[3].match(/^(.+?)\s*\(([^()]*)\)[\s.,;]*$/);
    points.push({
      time: `${match[1].padStart(2, "0")}:${match[2]}`,
      title: (withSpeaker ? withSpeaker[1] : match[3]).trim(),
      speaker: (withSpeaker && withSpeaker[2].trim()) || null,
    });
  }
  return { points, otherLines };
};

const [before, after] = (
  await Promise.all([mailed, petras].map((v) => tools.getAgenda({ meetingId: meeting.id, version: v.version })))
).map((agenda) => parse(agenda.text));

// Pair up points with the same title. If a title occurs more than once, the closest ones go together first.
const dropped = [...before.points];
const added = [...after.points];
const pairs = [];
const sameTime = (a, b) => a.time === b.time;
const sameSpeaker = (a, b) => key(a.speaker) === key(b.speaker);
for (const fits of [(a, b) => sameTime(a, b) && sameSpeaker(a, b), (a, b) => sameTime(a, b) || sameSpeaker(a, b), () => true]) {
  for (const old of [...dropped]) {
    const index = added.findIndex((point) => key(point.title) === key(old.title) && fits(old, point));
    if (index === -1) continue;
    pairs.push([old, added.splice(index, 1)[0]]);
    dropped.splice(dropped.indexOf(old), 1);
  }
}

const changed = pairs
  .filter(([old, now]) => !sameTime(old, now) || !sameSpeaker(old, now))
  .sort(([, a], [, b]) => a.time.localeCompare(b.time))
  .map(([old, now]) => ({
    title: now.title,
    ...(sameTime(old, now) ? {} : { time: { before: old.time, now: now.time } }),
    ...(sameSpeaker(old, now) ? {} : { speaker: { before: old.speaker, now: now.speaker } }),
  }));

return {
  meeting: { title: meeting.title, startsAt: meeting.startsAt },
  mailedVersion: mailed,
  petrasVersion: petras,
  newerVersionsByOthers: versions.filter((v) => v.version > petras.version),
  // A reworded title shows up as one dropped and one new point, usually with the same time or speaker.
  newPoints: added,
  droppedPoints: dropped,
  changedPoints: changed,
  unchangedPoints: pairs.length - changed.length,
  // Headings and remarks, which are not compared.
  linesThatAreNotPoints: { mailed: before.otherLines, petras: after.otherLines },
};
