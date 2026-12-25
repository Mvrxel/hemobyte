const { events } = await tools.listEvents({ from: "2026-10-07", to: "2026-10-07" });

function decodeHtml(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/gi, "&");
}

// Mail programs wrap links, for example as google.com/url?q=... or safelinks...?url=...
function unwrapLinks(text) {
  return text
    .replace(/https?:\/\/urldefense\.com\/v3\/__(.+?)__;[^\s"'<>]*/gi, "$1")
    .replace(/https?:\/\/[^\s"'<>]+/gi, (url) => {
      const target = url.match(/[?&](?:url|q|u)=(https?(?::|%3A)[^&]+)/i);
      if (!target) return url;
      try {
        return decodeURIComponent(target[1]);
      } catch {
        return target[1];
      }
    });
}

// Only links that join a call, not download pages, dial-in numbers or meeting options.
const rest = String.raw`[^\s"'<>()[\]{}|\\,]`;
const JOIN_LINK = new RegExp(
  String.raw`(?:https?:\/\/)?\b(?:` +
    [
      String.raw`(?:[\w-]+\.)*zoom(?:gov)?\.(?:us|com)\/(?:j|my|w|s|wc)\/${rest}+`,
      String.raw`meet\.google\.com\/(?:lookup\/[\w-]+|[a-z]{3}-?[a-z]{4}-?[a-z]{3}\b)${rest}*`,
      String.raw`teams\.(?:microsoft\.com|live\.com|cloud\.microsoft)\/(?:_#\/)?(?:l\/meetup-join|meet)\/${rest}+`,
    ].join("|") +
    ")",
  "gi",
);

function joinLinks(event) {
  const links = new Map();
  for (const text of [event.location, event.description]) {
    if (!text) continue;
    for (const match of unwrapLinks(decodeHtml(text)).match(JOIN_LINK) || []) {
      const trimmed = match.replace(/[.;:!?*]+$/, "");
      const link = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      // The same meeting can appear with and without its password: keep the longer link.
      const meeting = link.split("?")[0].replace(/^https?:\/\//i, "").toLowerCase();
      if (!links.has(meeting) || links.get(meeting).length < link.length) links.set(meeting, link);
    }
  }
  return [...links.values()];
}

// The times are already in Europe/Dublin.
const time = (event) => (event.allDay ? "all day" : `${event.start.slice(11, 16)}-${event.end.slice(11, 16)}`);

const calls = [];
const callsWithoutLink = [];
for (const event of events) {
  if (event.myResponse === "declined") continue;
  const links = joinLinks(event);
  if (links.length > 0) {
    const call = { time: time(event), title: event.title, link: links[0], myResponse: event.myResponse };
    if (links.length > 1) {
      call.otherLinks = links.slice(1);
      call.location = event.location;
      call.description = event.description;
    }
    calls.push(call);
  } else if (
    /zoom|google meet|meet\.google|g\.co\/meet|\bteams\b|video ?(?:call|conference|chat)/i.test(
      [event.title, event.location, event.description].filter(Boolean).join("\n"),
    )
  ) {
    callsWithoutLink.push({
      time: time(event),
      title: event.title,
      organizer: event.organizer,
      myResponse: event.myResponse,
      location: event.location,
      description: event.description ? event.description.slice(0, 2000) : null,
    });
  }
}

return { calls, callsWithoutLink, eventsToday: events.length };
