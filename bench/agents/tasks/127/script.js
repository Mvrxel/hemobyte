const openingDay = "2026-05-23";

const twoYearsAfter = (day) => {
  const [year, month, date] = day.slice(0, 10).split("-");
  // There is no 29 February two years after a leap year.
  return `${Number(year) + 2}-${month}-${month === "02" && date === "29" ? "28" : date}`;
};

const staff = await tools.listStaff({});
const lifeguards = staff.filter((person) => person.active && person.role === "lifeguard");

const runsOutBefore = [];
const runsOutOnOpeningDay = [];
const neverHandedIn = [];

for (const person of lifeguards) {
  const courseDates = person.certificates
    .filter((certificate) => certificate.type === "first_aid")
    .map((certificate) => certificate.courseDate)
    .sort();
  if (courseDates.length === 0) {
    neverHandedIn.push(person.name);
    continue;
  }
  const lastCourse = courseDates[courseDates.length - 1];
  const runsOut = twoYearsAfter(lastCourse);
  if (runsOut < openingDay) runsOutBefore.push({ name: person.name, lastCourse, runsOut });
  else if (runsOut === openingDay) runsOutOnOpeningDay.push({ name: person.name, lastCourse, runsOut });
}

runsOutBefore.sort((a, b) => a.runsOut.localeCompare(b.runsOut));

return {
  activeLifeguards: lifeguards.length,
  runsOutBefore,
  // Exactly two years after the course: whether this still counts on opening day is a matter of reading.
  runsOutOnOpeningDay,
  neverHandedIn,
};
