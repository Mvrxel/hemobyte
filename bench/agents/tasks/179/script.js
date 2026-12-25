const OPENING_DAY = "2026-05-18"; // Monday
const CUTOFF = "2024-05-14"; // interests that ended before this day ended more than two years ago

const { tenders } = await tools.searchTenders({});

// Find the school catering tender that is opened on Monday
const isCatering = (t) => /cater|meal|lunch/i.test(t.title);
const isSchool = (t) => /school|pupil/i.test(t.title);
const running = tenders.filter((t) => t.stage !== "cancelled" && t.stage !== "awarded");
const onMonday = running.filter((t) => t.openingAt?.startsWith(OPENING_DAY));
const selected =
  [
    onMonday.filter((t) => isCatering(t) && isSchool(t)),
    onMonday.filter(isCatering),
    running.filter((t) => t.stage === "submitted" && isCatering(t) && isSchool(t)),
  ].find((list) => list.length > 0) ?? [];

if (selected.length === 0) {
  return {
    problem: "No school catering tender with an opening on Monday was found",
    openingOnMonday: onMonday,
    similarTitles: tenders.filter((t) => isCatering(t) || isSchool(t)),
  };
}

const normalizeNumber = (number) => {
  const cleaned = (number ?? "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  if (cleaned === "") return null;
  return /^\d+$/.test(cleaned) ? cleaned.padStart(8, "0") : cleaned;
};

const LEGAL_WORDS = new Set(["ltd", "limited", "plc", "llp", "lp", "cic", "the", "and"]);
const GENERIC_WORDS = new Set([
  "catering", "caterers", "caterer", "school", "schools", "food", "foods", "meal", "meals", "kitchen", "kitchens",
  "service", "services", "group", "holdings", "company", "co", "uk", "of", "for", "in", "management", "solutions",
  "council", "trust", "international", "education",
]);
const nameWords = (name) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ'’.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w !== "" && !LEGAL_WORDS.has(w));
const nameKey = (name) => nameWords(name).join(" ");

// The bidder that an interest certainly refers to
const findBidder = (interest, bidders) => {
  const number = normalizeNumber(interest.companyNumber);
  if (number !== null) return bidders.find((b) => normalizeNumber(b.companyNumber) === number);
  const key = nameKey(interest.organisation);
  return key === "" ? undefined : bidders.find((b) => nameKey(b.companyName) === key);
};

// Bidders whose name has a distinctive word in common with the organisation or the details
const findSimilarBidders = (interest, bidders) => {
  const words = new Set(nameWords(`${interest.organisation} ${interest.details}`));
  return bidders
    .filter((b) => nameWords(b.companyName).some((w) => w.length > 2 && !GENERIC_WORDS.has(w) && words.has(w)))
    .map((b) => b.companyName);
};

const checkTender = async ({ id }) => {
  const tender = await tools.getTender({ tenderId: id });
  const { bidders, panel } = tender;

  const haveToBeReplaced = [];
  const otherInterestsToReview = [];
  const oldInterestsIgnored = [];
  const couldNotBeChecked = [];
  const noInterestInABidder = [];

  await Promise.all(
    panel.map(async (member) => {
      const person = { name: member.name, role: member.role };
      let register;
      try {
        register = await tools.getDeclaredInterests({ personId: member.personId });
      } catch (error) {
        couldNotBeChecked.push({ ...person, error: error.message });
        return;
      }

      const reasons = [];
      for (const interest of register.interests) {
        const bidder = findBidder(interest, bidders);
        const summary = {
          organisation: interest.organisation,
          companyNumber: interest.companyNumber,
          kind: interest.kind,
          details: interest.details,
          startedOn: interest.startedOn,
          endedOn: interest.endedOn,
        };
        const tooOld = interest.endedOn !== null && interest.endedOn < CUTOFF;

        if (tooOld) {
          if (bidder) oldInterestsIgnored.push({ ...person, bidder: bidder.companyName, ...summary });
        } else if (bidder) {
          reasons.push({ bidder: bidder.companyName, ...summary });
        } else {
          otherInterestsToReview.push({
            ...person,
            ...summary,
            biddersWithSimilarName: findSimilarBidders(interest, bidders),
          });
        }
      }

      if (reasons.length > 0) haveToBeReplaced.push({ ...person, reasons });
      else noInterestInABidder.push({ ...person, registerLastReviewedOn: register.lastReviewedOn });
    }),
  );

  // Those that may refer to a bidder first
  otherInterestsToReview.sort((a, b) => b.biddersWithSimilarName.length - a.biddersWithSimilarName.length);

  return {
    tender: { id: tender.id, title: tender.title, stage: tender.stage, openingAt: tender.openingAt },
    bidders: bidders.map((b) => ({ name: b.companyName, companyNumber: b.companyNumber })),
    panelSize: panel.length,
    haveToBeReplaced,
    // Current or recent interests without a certain match, in case one is a bidder under another name
    otherInterestsToReview,
    oldInterestsIgnored,
    noInterestInABidder,
    couldNotBeChecked,
  };
};

const results = await Promise.all(selected.map(checkTender));
return results.length === 1 ? results[0] : { note: "Several tenders match", results };
