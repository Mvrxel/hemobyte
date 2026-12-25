const { holidays } = await tools.listHolidays({ country: "GB", year: 2027 });

const bankHolidays = new Map(
  holidays
    .filter((holiday) => holiday.kind === "bank_holiday" && (holiday.regions === null || holiday.regions.includes("GB-ENG")))
    .map((holiday) => [holiday.date, holiday.name])
);

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const iso = (date) => date.toISOString().slice(0, 10);
const isWorkingDay = (date) => date.getUTCDay() !== 0 && date.getUTCDay() !== 6 && !bankHolidays.has(iso(date));
const describe = (date) => ({ date: iso(date), weekday: weekdays[date.getUTCDay()] });

const schedule = months.map((month, index) => {
  // Day 0 of the next month is the last day of this month.
  const day = new Date(Date.UTC(2027, index + 1, 0));
  while (!isWorkingDay(day)) day.setUTCDate(day.getUTCDate() - 1);
  const payday = describe(day);

  let workingDaysBack = 0;
  while (workingDaysBack < 3) {
    day.setUTCDate(day.getUTCDate() - 1);
    if (isWorkingDay(day)) workingDaysBack++;
  }
  return { month, salaryFileDue: describe(day), payday };
});

return {
  schedule,
  bankHolidaysInEngland: [...bankHolidays].map(([date, name]) => ({ date, name })),
};
