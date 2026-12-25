const { albums } = await tools.listAlbums({});
const sameTitle = albums.filter((a) => a.title.trim().toLowerCase() === "denmark 2026");
const sharedOnes = sameTitle.filter((a) => a.shared);
const candidates = sharedOnes.length > 0 ? sharedOnes : sameTitle;
if (candidates.length !== 1) {
  return {
    added: 0,
    problem:
      candidates.length === 0
        ? 'There is no album called "Denmark 2026". Nothing was added.'
        : 'There are several albums called "Denmark 2026". Nothing was added.',
    albums: (candidates.length > 0 ? candidates : albums.filter((a) => /denmark|danmark/i.test(a.title))).map(
      ({ id, title, itemCount, shared, sharedWith }) => ({ id, title, itemCount, shared, sharedWith })
    ),
  };
}
const album = candidates[0];

const library = new Map();
let pageToken;
do {
  const page = await tools.searchLibrary({
    takenFrom: "2026-07-18",
    takenTo: "2026-07-26",
    ...(pageToken ? { pageToken } : {}),
  });
  for (const item of page.items) library.set(item.id, item);
  pageToken = page.nextPageToken;
} while (pageToken);

const items = [...library.values()];
const photos = items.filter((item) => item.kind === "photo");

// Photos with a recorded place outside Denmark stay out. This only works if the places name the country.
const inDenmark = (place) => /denmark|danmark/i.test(place);
const placesNameCountry = photos.some((p) => p.place !== null && inDenmark(p.place));
const elsewhere = placesNameCountry ? photos.filter((p) => p.place !== null && !inDenmark(p.place)) : [];
const toAdd = photos
  .filter((p) => !elsewhere.includes(p))
  .sort((a, b) => a.takenAt.localeCompare(b.takenAt));

const pause = (ms) =>
  typeof setTimeout === "function" ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

const addBatch = async (mediaIds) => {
  const maxAttempts = 8;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.addToAlbum({ albumId: album.id, mediaIds });
    } catch (error) {
      // When the service is busy nothing was added, so the same call can be repeated.
      if (!/temporarily unavailable/i.test(error.message) || attempt === maxAttempts) throw error;
      await pause(300 * attempt);
    }
  }
};

let added = 0;
let alreadyInAlbum = 0;
const failed = [];
for (let i = 0; i < toAdd.length; i += 25) {
  const batch = toAdd.slice(i, i + 25);
  try {
    const result = await addBatch(batch.map((p) => p.id));
    added += result.added;
    alreadyInAlbum += result.alreadyInAlbum;
  } catch (error) {
    failed.push({ photos: batch.map((p) => p.filename), error: error.message });
  }
}

const countByPlace = (list) => {
  const counts = {};
  for (const p of list) {
    const place = p.place ?? "no location recorded";
    counts[place] = (counts[place] ?? 0) + 1;
  }
  return counts;
};

return {
  added,
  alreadyInAlbum,
  album: { title: album.title, shared: album.shared, sharedWith: album.sharedWith },
  photosToAdd: toAdd.length,
  photosByPlace: countByPlace(toAdd),
  leftOut: {
    videos: items.filter((item) => item.kind === "video").length,
    screenshots: items.filter((item) => item.kind === "screenshot").length,
    photosTakenOutsideDenmark: countByPlace(elsewhere),
  },
  failed,
};
