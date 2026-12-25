const since = Date.parse("2026-01-01T00:00:00Z");

const { chats } = await tools.listChats({});
const normalize = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const chat =
  chats.find((c) => normalize(c.name) === "brennan cousins") ?? chats.find((c) => normalize(c.name).includes("brennan cousins"));
if (!chat) {
  return { error: "There is no chat called Brennan Cousins", chats: chats.map((c) => c.name) };
}

// Newest first, so we can stop at the first page that reaches back to last year.
const messages = [];
let cursor;
let reachedLastYear = false;
do {
  const page = await tools.listMessages(cursor ? { chatId: chat.id, cursor } : { chatId: chat.id });
  for (const message of page.messages) {
    if (Date.parse(message.sentAt) >= since) messages.push(message);
    else reachedLastYear = true;
  }
  cursor = page.nextCursor;
} while (cursor && !reachedLastYear);
messages.sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

const memberNames = new Map(chat.members.map((member) => [member.userId, member.displayName]));
const nameOf = (userId) => memberNames.get(userId) ?? `unknown (no longer in the chat, ${userId})`;

// Also finds links without "https://". The path ends at a space, a bracket, a quotation mark or an emoji.
const linkPattern =
  /(?<![\w.@-])(?:https?:\/\/)?((?:[a-z0-9-]+\.)*(?:airbnb\.[a-z]{2,3}(?:\.[a-z]{2})?|abnb\.me|booking\.com))(\/[\w\-.~%/!$&+,;=:@*?#|]*)/gi;

function parseLink(host, rest) {
  const cleanHost = host.toLowerCase();
  const path = rest.replace(/[?#].*$/, "").replace(/[.,;:!*_~]+$/, "").replace(/\/+$/, "");
  const link = `https://${cleanHost}${path}`;
  const site = cleanHost.endsWith("booking.com") ? "Booking.com" : "Airbnb";

  if (site === "Airbnb") {
    // The same house has the same number on airbnb.com, airbnb.ie and airbnb.co.uk.
    const room = path.match(/\/rooms\/(?:[a-z]+\/)?(\d+)/i);
    if (room) return { site, link, key: `airbnb:${room[1]}`, kind: "place" };
    const named = path.match(/^\/h\/([^/]+)/i);
    if (named) return { site, link, key: `airbnb:h:${named[1].toLowerCase()}`, kind: "place" };
    if ((cleanHost.endsWith("abnb.me") && path) || /^\/(?:l|slink)\/[^/]+/i.test(path)) {
      return { site, link, key: `${cleanHost}${path}`, kind: "short" };
    }
  } else {
    // "house.en-gb.html" and "house.html" are the same house in different languages.
    const hotel = path.match(/\/hotel\/([a-z]{2})\/([^/]+?)(?:\.[a-z]{2}(?:-[a-z]{2,4})?)?\.html$/i);
    if (hotel) return { site, link, key: `booking:${hotel[1]}/${hotel[2]}`.toLowerCase(), kind: "place" };
    if (/\/hotel\/[a-z]{2}\/[^/]+/i.test(path)) return { site, link, key: `booking:${path}`.toLowerCase(), kind: "place" };
    if (/^\/share-[^/]+/i.test(path)) return { site, link, key: `booking:${path}`, kind: "short" };
  }
  return { site, link, key: null, kind: "other" };
}

const places = new Map();
const otherLinks = [];
for (const message of messages) {
  if (!message.text) continue; // deleted, or a photo without a caption
  for (const [whole, host, rest] of message.text.matchAll(linkPattern)) {
    const { site, link, key, kind } = parseLink(host, rest);
    const post = { postedBy: nameOf(message.senderId), date: message.sentAt.slice(0, 10) };
    if (kind === "other") {
      // Searches, wish lists and the like. They mean nothing without the part after the question mark.
      otherLinks.push({ site, link: whole, ...post });
      continue;
    }
    const known = places.get(key);
    if (known) {
      known.timesPosted += 1;
    } else {
      places.set(key, {
        site,
        link,
        firstPostedBy: post.postedBy,
        firstPostedOn: post.date,
        timesPosted: 1,
        // A short link hides the house behind it, so it could be one that is listed already.
        ...(kind === "short" ? { shortLink: true } : {}),
      });
    }
  }
}

return {
  chat: chat.name,
  messagesSinceNewYear: messages.length,
  places: [...places.values()],
  otherLinks,
};
