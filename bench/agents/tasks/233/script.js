const TODAY = "2026-11-18";
const MAX_TEXT = 160;

const [me, { events }] = await Promise.all([tools.getMyProfile({}), tools.listMyEvents({ date: TODAY })]);

const brief = (event) => ({
  title: event.title,
  start: event.start,
  organizer: event.organizer,
  myResponse: event.myResponse,
  status: event.status,
});

const atThree = events.filter(
  (event) =>
    !event.allDay &&
    event.start.startsWith(`${TODAY}T15:00`) &&
    event.status === "confirmed" &&
    event.myResponse !== "declined",
);
if (atThree.length === 0) {
  return { sent: false, reason: "There is no meeting at 3:00 pm today that is still on", eventsToday: events.map(brief) };
}

const setUpByOthers = atThree.filter(
  (event) => event.myResponse !== "organizer" && event.organizer.email.toLowerCase() !== me.email.toLowerCase(),
);
if (setUpByOthers.length === 0) {
  return { sent: false, reason: "The user set up the 3:00 pm meeting, so there is no one else to text", meetings: atThree.map(brief) };
}

const accepted = setUpByOthers.filter((event) => event.myResponse === "accepted");
const candidates = accepted.length > 0 ? accepted : setUpByOthers;
if (candidates.length > 1) {
  return { sent: false, reason: "There is more than one meeting at 3:00 pm today", meetings: candidates.map(brief) };
}
const meeting = candidates[0];

let organizer;
try {
  organizer = await tools.getColleague({ email: meeting.organizer.email });
} catch (error) {
  return {
    sent: false,
    reason: `The organizer could not be looked up in the directory: ${String(error?.message ?? error)}`,
    meeting: brief(meeting),
  };
}
if (!organizer.mobilePhone) {
  return {
    sent: false,
    reason: "The directory has no cell phone for the organizer, and the desk phone cannot receive texts",
    meeting: brief(meeting),
    organizer: { name: organizer.name, email: organizer.email, deskPhone: organizer.deskPhone },
  };
}

// The recipient does not see who the text is from, so it has to say so.
const versions = [
  `This is ${me.name}. I'm stuck at the courthouse and will be 10 minutes late for "${meeting.title}" at 3:00. Please start without me.`,
  `This is ${me.name}. I'm stuck at the courthouse and will be 10 minutes late for our 3:00 meeting. Please start without me.`,
  `${me.name} here: 10 minutes late for our 3:00, stuck at the courthouse. Please start without me.`,
];
const text = versions.find((version) => version.length <= MAX_TEXT) ?? versions[2].slice(0, MAX_TEXT);

try {
  const { status } = await tools.sendTextMessage({ to: organizer.mobilePhone, text });
  return { sent: true, status, to: { name: organizer.name, mobilePhone: organizer.mobilePhone }, text, meeting: brief(meeting) };
} catch (error) {
  return {
    sent: false,
    reason: `Sending the text failed: ${String(error?.message ?? error)}`,
    organizer: { name: organizer.name, mobilePhone: organizer.mobilePhone, deskPhone: organizer.deskPhone },
    text,
    meeting: brief(meeting),
  };
}
