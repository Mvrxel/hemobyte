const TRAVELLERS = 6;
const ARRIVAL = "2027-02-14";
const VALID_UNTIL_AT_LEAST = "2027-08-14"; // six months after the arrival
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function daysBefore(day, count) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() - count);
  return date.toISOString().slice(0, 10);
}
const withWeekday = (day) => `${WEEKDAYS[new Date(day + "T00:00:00Z").getUTCDay()]} ${day}`;

const inHandsBy = daysBefore(ARRIVAL, 7);
const applyBy = daysBefore(inHandsBy, 6 * 7);

// All documents, not only passports, so that family members without a passport in the safe show up too.
const { documents } = await tools.listDocuments({});

const people = new Map();
for (const doc of documents) {
  const holder = doc.holder?.trim().replace(/\s+/g, " ");
  if (!holder) continue;
  if (!people.has(holder)) people.set(holder, []);
  if (doc.type === "passport" && doc.replacedBy === null) people.get(holder).push(doc);
}

const needNewPassport = [];
const passportIsFine = [];
const expiryDateMissing = [];
const noCurrentPassportInSafe = [];

for (const [name, passports] of people) {
  if (passports.length === 0) {
    noCurrentPassportInSafe.push(name);
    continue;
  }
  const entry = {
    name,
    currentPassports: passports.map((doc) => ({
      title: doc.title,
      issuedBy: doc.issuedBy,
      numberEnding: doc.numberEnding,
      expiresOn: doc.expiresOn,
    })),
  };
  if (passports.some((doc) => doc.expiresOn !== null && doc.expiresOn >= VALID_UNTIL_AT_LEAST)) {
    passportIsFine.push(entry);
  } else if (passports.some((doc) => doc.expiresOn === null)) {
    expiryDateMissing.push(entry);
  } else {
    needNewPassport.push(entry);
  }
}

const peopleWithPassport = needNewPassport.length + passportIsFine.length + expiryDateMissing.length;

return {
  arrival: withWeekday(ARRIVAL),
  passportsMustBeValidUntilAtLeast: VALID_UNTIL_AT_LEAST,
  needNewPassport,
  passportIsFine,
  expiryDateMissing,
  noCurrentPassportInSafe,
  peopleWithCurrentPassport: peopleWithPassport,
  travellers: TRAVELLERS,
  allTravellersCovered: peopleWithPassport === TRAVELLERS,
  passportsInHandsBy: withWeekday(inHandsBy),
  lastDayToApply: withWeekday(applyBy),
};
