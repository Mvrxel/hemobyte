// 17:25 UTC is 18:25 on the clock in the UK, which is on summer time.
const NOW_UK = "2026-09-14T18:25";

const { gigs } = await tools.listGigs({ from: "2026-09-14", to: "2026-11-30" });

const dayBefore = (date) => {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
};

// "19:30" becomes "7.30 pm", "19:00" becomes "7 pm".
const clock = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}${minutes ? `.${String(minutes).padStart(2, "0")}` : ""} ${hours < 12 ? "am" : "pm"}`;
};

const scheduled = [];
const tooLate = [];
const cancelled = [];
const failed = [];

for (const gig of gigs) {
  const info = { date: gig.date, venue: gig.venue, town: gig.town, status: gig.status, notes: gig.notes };
  if (gig.status === "cancelled") {
    cancelled.push(info);
    continue;
  }

  const ending = gig.status === "soldOut" ? "Sold out!" : `Tickets: ${gig.ticketUrl}`;
  const text = `Tomorrow: ${gig.venue}, ${gig.town}. Doors ${clock(gig.doorsAt)}. ${ending}`;
  const publishAt = `${dayBefore(gig.date)}T18:00`;
  if (publishAt <= NOW_UK) {
    tooLate.push({ ...info, publishAt, text });
    continue;
  }

  try {
    const post = await tools.createPost({ channels: ["facebook", "instagram"], text, publishAt });
    scheduled.push({ ...info, postId: post.id, publishAt: post.publishAt, channels: post.channels, text: post.text });
  } catch (error) {
    failed.push({ ...info, publishAt, text, error: String(error?.message ?? error) });
  }
}

return { scheduledCount: scheduled.length, scheduled, tooLate, cancelled, failed };
