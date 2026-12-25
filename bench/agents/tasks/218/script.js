const FROM = "2027-02-02"; // today, Tuesday
const TO = "2027-02-06"; // Saturday
const MAX_TEXT = 480;

const errorText = (error) => String(error?.message ?? error);

async function sleep(ms) {
  if (typeof setTimeout === "function") {
    await new Promise((resolve) => setTimeout(resolve, ms));
  } else {
    const end = Date.now() + ms;
    while (Date.now() < end) {}
  }
}

// Repeats a call only when the service was busy, because then nothing has happened yet.
async function whenBusyRetry(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 8 || !/service busy/i.test(errorText(error))) throw error;
      await sleep(Math.min(500 * 2 ** (attempt - 1), 5000));
    }
  }
}

// The start is already in studio time, so day and time are read straight from the string.
function when(lesson) {
  const [date, time] = lesson.start.split("T");
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${date}T00:00:00Z`).getUTCDay()];
  const [, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const monthName = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1];
  return `${weekday} ${monthName} ${day}, ${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

const describe = (lesson) => `${lesson.studentName}: ${when(lesson)}`;

// 1. Read everything before changing anything.
const lessonsById = new Map();
for (let page = 1; ; page++) {
  const result = await whenBusyRetry(() => tools.listLessons({ from: FROM, to: TO, page }));
  for (const lesson of result.lessons) lessonsById.set(lesson.id, lesson);
  if (page >= result.pageCount) break;
}
const booked = [...lessonsById.values()]
  .filter((lesson) => lesson.status === "booked")
  .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

const contactByStudent = new Map();
const lookupErrors = new Map();
for (const studentId of new Set(booked.map((lesson) => lesson.studentId))) {
  try {
    const { student } = await whenBusyRetry(() => tools.getStudent({ studentId }));
    contactByStudent.set(studentId, student.contact);
  } catch (error) {
    lookupErrors.set(studentId, errorText(error));
  }
}

// 2. Cancel the lessons.
const cancelled = [];
const notCancelled = [];
for (const lesson of booked) {
  try {
    await whenBusyRetry(() => tools.cancelLesson({ lessonId: lesson.id, reason: "teacher_ill" }));
    cancelled.push(lesson);
  } catch (error) {
    const contact = contactByStudent.get(lesson.studentId);
    notCancelled.push({
      lesson: describe(lesson),
      error: errorText(error),
      contact: contact ? { name: contact.name, mobile: contact.mobile, homePhone: contact.homePhone } : null,
    });
  }
}

// 3. One text per family, only about lessons that really are cancelled.
const families = new Map();
const noContactFound = [];
for (const lesson of cancelled) {
  const contact = contactByStudent.get(lesson.studentId);
  if (!contact) {
    noContactFound.push({ lesson: describe(lesson), error: lookupErrors.get(lesson.studentId) });
    continue;
  }
  if (!families.has(contact.id)) families.set(contact.id, { contact, lessons: [] });
  families.get(contact.id).lessons.push(lesson);
}

function writeText({ contact, lessons }) {
  const one = lessons.length === 1;
  const opening = `Hello ${contact.name}, I've come down with the flu and have to cancel ${one ? "this lesson" : "these lessons"}:`;
  const closing = `I'll be in touch about ${one ? "a make-up lesson" : "make-up lessons"}. Sorry for the short notice!`;

  const byStudent = new Map();
  for (const lesson of lessons) {
    if (!byStudent.has(lesson.studentId)) byStudent.set(lesson.studentId, { name: lesson.studentName, times: [] });
    byStudent.get(lesson.studentId).times.push(when(lesson));
  }
  const compact = [...byStudent.values()].map((student) => `${student.name}: ${student.times.join("; ")}`).join("\n");

  const versions = [
    [opening, ...lessons.map((lesson) => `- ${lesson.studentName} (${lesson.subject}): ${when(lesson)}`), closing].join("\n"),
    [opening, compact, closing].join("\n"),
    ["I have the flu. Cancelled:", compact, "I'll be in touch about make-up lessons."].join("\n"),
  ];
  return versions.find((text) => text.length <= MAX_TEXT) ?? null;
}

const texted = [];
const toPhone = [];
const textFailed = [];
for (const family of families.values()) {
  const { contact } = family;
  const lessons = family.lessons.map(describe);
  if (!contact.mobile) {
    toPhone.push({ name: contact.name, homePhone: contact.homePhone, email: contact.email, lessons });
    continue;
  }
  const details = { name: contact.name, mobile: contact.mobile, homePhone: contact.homePhone, lessons };
  const text = writeText(family);
  if (text === null) {
    textFailed.push({ ...details, error: `The lessons do not fit into one text of ${MAX_TEXT} characters; nothing was sent` });
    continue;
  }
  try {
    await whenBusyRetry(() => tools.sendText({ to: contact.mobile, text }));
    texted.push({ name: contact.name, lessons });
  } catch (error) {
    textFailed.push({ ...details, error: errorText(error) });
  }
}

return {
  period: `${FROM} to ${TO}`,
  bookedLessonsFound: booked.length,
  cancelledCount: cancelled.length,
  notCancelled,
  texted,
  noMobileSoPleasePhone: toPhone,
  textFailed,
  noContactFound,
};
