// Next week, Monday to Sunday.
const from = "2026-10-12";
const to = "2026-10-18";

const [rehearsals, scenes, cast, absences] = await Promise.all([
  tools.listRehearsals({ from, to }),
  tools.listScenes({}),
  tools.getCast({}),
  tools.listAbsences({ from, to }),
]);

const sceneById = new Map(scenes.map((scene) => [scene.id, scene]));
const activeAbsences = absences.filter((absence) => !absence.withdrawn);

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const sceneLabel = (scene) => `${scene.number} ${scene.title}`;
const describe = (rehearsal) => {
  const day = rehearsal.startsAt.slice(0, 10);
  return {
    day: `${WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()]} ${day}`,
    time: `${rehearsal.startsAt.slice(11, 16)}-${rehearsal.endsAt.slice(11, 16)}`,
    venue: rehearsal.venue,
    note: rehearsal.note,
  };
};

const planned = rehearsals
  .filter((rehearsal) => rehearsal.status === "planned")
  .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

const affected = [];
const everyoneCanCome = [];
const noScenesListed = [];

for (const rehearsal of planned) {
  const day = rehearsal.startsAt.slice(0, 10);
  const rehearsedScenes = rehearsal.sceneIds.map((id) => sceneById.get(id)).filter(Boolean);
  if (rehearsedScenes.length === 0) {
    noScenesListed.push(describe(rehearsal));
    continue;
  }

  const missing = new Map();
  const hitSceneIds = new Set();
  for (const entry of cast) {
    const memberAbsences = activeAbsences.filter(
      (a) => a.memberId === entry.memberId && a.from.slice(0, 10) <= day && a.to.slice(0, 10) >= day
    );
    if (memberAbsences.length === 0) continue;

    const hitScenes = rehearsedScenes.filter((scene) => scene.characterIds.includes(entry.characterId));
    if (hitScenes.length === 0) continue;

    hitScenes.forEach((scene) => hitSceneIds.add(scene.id));
    const person = missing.get(entry.memberId) ?? {
      name: entry.memberName,
      absent: memberAbsences.map((a) => ({ from: a.from, to: a.to, reason: a.reason })),
      plays: [],
    };
    person.plays.push({ character: entry.characterName, scenes: hitScenes.map(sceneLabel) });
    missing.set(entry.memberId, person);
  }

  if (missing.size === 0) {
    everyoneCanCome.push({ ...describe(rehearsal), scenes: rehearsedScenes.map(sceneLabel) });
  } else {
    affected.push({
      ...describe(rehearsal),
      missing: [...missing.values()],
      scenesNotAffected: rehearsedScenes.filter((scene) => !hitSceneIds.has(scene.id)).map(sceneLabel),
    });
  }
}

return {
  week: { from, to },
  affected,
  everyoneCanCome,
  noScenesListed,
  cancelled: rehearsals.filter((r) => r.status === "cancelled").map(describe),
};
