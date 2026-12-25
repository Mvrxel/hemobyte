const [before, after] = await Promise.all([
  tools.getSpecification({ specId: "SPEC-118", version: 2 }),
  tools.getSpecification({ specId: "SPEC-118", version: 3 }),
]);

// Reduces a text to what matters: no spacing, capital letters or punctuation. Punctuation inside numbers
// ("1.5", "10-20"), minus signs, percent signs and symbols such as "<" stay, because they change the meaning.
const essence = (text) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐-―−]/g, "-")
    .replace(/(\d)\s*-\s*(\d)/g, "$1-$2")
    .replace(/(^|[\s(])-(?=\d)/g, "$1−")
    .replace(/(\d)[,\s](?=\d{3}(?!\d))/g, "$1")
    .replace(/(?<!\d)[^\p{L}\p{N}\p{M}\p{S}%]|[^\p{L}\p{N}\p{M}\p{S}%](?!\d)/gu, "");

const oldById = new Map(before.requirements.map((requirement) => [requirement.id, requirement]));
const newIds = new Set(after.requirements.map((requirement) => requirement.id));

const added = after.requirements.filter((requirement) => !oldById.has(requirement.id));
const dropped = before.requirements.filter((requirement) => !newIds.has(requirement.id));

const reworded = [];
const samePlainTextOtherChange = [];
let onlyFormattingChanged = 0;

for (const now of after.requirements) {
  const old = oldById.get(now.id);
  if (!old) continue;

  const otherChanges = {};
  if (old.priority !== now.priority) otherChanges.priority = { old: old.priority, new: now.priority };
  if (essence(old.section) !== essence(now.section)) otherChanges.section = { old: old.section, new: now.section };

  if (essence(old.text) !== essence(now.text)) {
    reworded.push({ id: now.id, section: now.section, oldText: old.text, newText: now.text, ...otherChanges });
    continue;
  }
  if (old.text !== now.text) onlyFormattingChanged++;
  if (Object.keys(otherChanges).length > 0) {
    samePlainTextOtherChange.push({ id: now.id, text: now.text, ...otherChanges });
  }
}

const describe = (version) => ({
  version: version.version,
  status: version.status,
  issuedBy: version.issuedBy,
  issuedAt: version.issuedAt,
  requirementCount: version.requirements.length,
});

return {
  title: after.title,
  oldVersion: describe(before),
  newVersion: describe(after),
  added,
  dropped,
  reworded,
  // Same wording, but another priority or section
  priorityOrSectionChangedOnly: samePlainTextOtherChange,
  ignoredFormattingChanges: onlyFormattingChanged,
};
