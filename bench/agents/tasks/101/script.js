const { unit, site, boxes } = await tools.listBoxes({});

const normalize = (text) =>
  (text ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

const isRaclette = (text) => /ra[ck]+let/.test(normalize(text));

// `context` is the label of the box: "boots Mia" in a box labelled "Ski things" are ski boots.
function isSkiBoots(text, context = "") {
  const t = normalize(text);
  if (/\b(?:apres|after)[\s-]*ski/.test(t)) return false;
  if (/\bboots?[\s-]*(?:bags?|dryers?|driers?|warmers?|heaters?|trees?)\b/.test(t)) return false;
  if (/\bski[\s-]*(?:boots?|shoes?|schuhe?)\b|chaussures? de ski/.test(t)) return true;
  if (!/\bboots?\b/.test(t)) return false;
  if (/\b(?:hiking|walking|rubber|rain|wellington|snow|snowboard|football|riding|winter|work|cowboy|ankle)[\s-]+boots?\b/.test(t)) return false;
  return /\bski(?:s|ing)?\b/.test(`${t} ${normalize(context)}`);
}

// Things that may belong to it, but where the wording is not clear enough.
const isPerhaps = (text) =>
  /\bski|boots?\b|snowboard|fondue|cheese|\bpans?\b|\bgrill|scraper|poelon|coupelle|pfannchen/.test(normalize(text));

function inspect(box) {
  const skiBootItems = box.contents.filter((item) => isSkiBoots(item, box.label));
  const racletteItems = box.contents.filter(isRaclette);
  return {
    skiBootItems,
    racletteItems,
    hasSkiBoots: skiBootItems.length > 0 || isSkiBoots(box.label),
    hasRaclette: racletteItems.length > 0 || isRaclette(box.label),
    noteMentionsIt: isSkiBoots(box.note, box.label) || isRaclette(box.note),
  };
}

const inUnit = boxes.filter((box) => box.removedOn === null);

const boxesOnTopOf = (box) =>
  box.place === null
    ? []
    : inUnit
        .filter(
          (other) =>
            other.place !== null &&
            other.place.side === box.place.side &&
            other.place.stack === box.place.stack &&
            other.place.level > box.place.level
        )
        .sort((a, b) => b.place.level - a.place.level)
        .map((other) => ({ number: other.number, label: other.label, weightKg: other.weightKg, fragile: other.fragile }));

const describe = (box) => ({
  number: box.number,
  label: box.label,
  place: box.place, // level 1 is on the floor
  contents: box.contents,
  note: box.note,
});

const boxesToGet = [];
const onlyMentionedInNote = [];
const perhaps = [];
for (const box of inUnit) {
  const result = inspect(box);
  if (result.hasSkiBoots || result.hasRaclette) {
    boxesToGet.push({
      ...describe(box),
      neededFor: [result.hasSkiBoots && "ski boots", result.hasRaclette && "raclette"].filter(Boolean),
      matchingItems: [...new Set([...result.skiBootItems, ...result.racletteItems])],
      weightKg: box.weightKg,
      fragile: box.fragile,
      boxesOnTop: boxesOnTopOf(box),
    });
  } else if (result.noteMentionsIt) {
    onlyMentionedInNote.push(describe(box));
  } else if ([box.label, box.note, ...box.contents].some(isPerhaps)) {
    perhaps.push(describe(box));
  }
}

// In the order in which one walks along the stacks, the upper box first.
const placeOrder = (a, b) => {
  if (a.place === null || b.place === null) return Number(a.place === null) - Number(b.place === null);
  return a.place.side.localeCompare(b.place.side) || a.place.stack - b.place.stack || b.place.level - a.place.level;
};

const alreadyTakenOut = boxes
  .filter((box) => box.removedOn !== null)
  .filter((box) => {
    const result = inspect(box);
    return result.hasSkiBoots || result.hasRaclette || result.noteMentionsIt;
  })
  .map((box) => ({ number: box.number, label: box.label, contents: box.contents, removedOn: box.removedOn, note: box.note }));

return {
  unit,
  site,
  boxesToGet: boxesToGet.sort(placeOrder),
  onlyMentionedInNote,
  perhaps,
  alreadyTakenOut,
};
