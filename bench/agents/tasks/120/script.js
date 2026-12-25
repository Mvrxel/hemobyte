const { cameras } = await tools.listCameras({});

const readClips = async (camera) => {
  const clips = [];
  let page = 1;
  while (page) {
    const result = await tools.listClips({ cameraId: camera.id, from: "2026-11-01", to: "2026-11-30", page });
    clips.push(...result.clips);
    page = result.nextPage;
  }
  return clips;
};

const makeTable = (clips) => {
  const animals = new Map();
  for (const clip of clips) {
    if (!clip.subject || clip.subject === "person" || clip.subject === "cat") continue;
    if (clip.confidence === null || clip.confidence < 0.7) continue;
    if (!animals.has(clip.subject)) animals.set(clip.subject, { clips: 0, days: new Set(), hours: new Array(24).fill(0) });
    const entry = animals.get(clip.subject);
    entry.clips++;
    entry.days.add(clip.recordedAt.slice(0, 10));
    entry.hours[Number(clip.recordedAt.slice(11, 13))]++;
  }
  return [...animals]
    .map(([animal, entry]) => {
      const most = Math.max(...entry.hours);
      return {
        animal,
        clips: entry.clips,
        differentDays: entry.days.size,
        // More than one entry means a tie. "21:00" stands for 21:00 to 21:59.
        busiestHours: entry.hours.flatMap((count, hour) => (count === most ? [`${String(hour).padStart(2, "0")}:00`] : [])),
        clipsInBusiestHour: most,
      };
    })
    .sort((a, b) => b.clips - a.clips || b.differentDays - a.differentDays || a.animal.localeCompare(b.animal));
};

const all = await Promise.all(cameras.map(async (camera) => ({ name: camera.name, clips: await readClips(camera) })));

// If some cameras are named after the back garden, only those count; otherwise all of them do.
const backGarden = all.filter((camera) => /back\s*garden/i.test(camera.name));
const used = backGarden.length > 0 ? backGarden : all;
const usedClips = used.flatMap((camera) => camera.clips);

return {
  camerasInTable: used.map((camera) => camera.name),
  table: makeTable(usedClips),
  leftOut: {
    peopleAndCats: usedClips.filter((clip) => clip.subject === "person" || clip.subject === "cat").length,
    animalsUnder70PercentSure: usedClips.filter(
      (clip) => clip.subject && clip.subject !== "person" && clip.subject !== "cat" && (clip.confidence === null || clip.confidence < 0.7)
    ).length,
    notRecognised: usedClips.filter((clip) => !clip.subject).length,
  },
  perCamera: all.length > 1 ? all.map((camera) => ({ camera: camera.name, table: makeTable(camera.clips) })) : undefined,
};
