const NEW_ADDRESS = "https://lindgarn.de";
// The old address at the start of the URL, with or without www, and nothing that merely looks like it.
const OLD_ADDRESS = /^\s*(?:(?:https?:)?\/\/)?(?:www\.)?wollstube-lind\.de(?::\d+)?(?=[\/?#]|\s*$)/i;
const OLD_SUBDOMAIN = /^\s*(?:(?:https?:)?\/\/)?(?:[a-z0-9-]+\.)+wollstube-lind\.de(?::\d+)?(?=[\/?#]|\s*$)/i;

// Read the whole list before changing anything.
const links = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listLinks({ page });
  for (const link of result.links) links.set(link.id, link);
  page = result.nextPage;
}

async function updateWithRetry(linkId, destinationUrl) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.updateLink({ linkId, destinationUrl });
    } catch (error) {
      if (attempt === 6 || !/unavailable|try again/i.test(error.message)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
}

const changed = [];
const notChanged = [];
const oldAddressElsewhere = [];

for (const link of links.values()) {
  if (link.status !== "active") continue;
  const info = { shortUrl: link.shortUrl, title: link.title, destinationUrl: link.destinationUrl };

  if (!OLD_ADDRESS.test(link.destinationUrl)) {
    if (OLD_SUBDOMAIN.test(link.destinationUrl)) {
      notChanged.push({ ...info, reason: "Goes to a subdomain of the old address; its new address is not known." });
    } else if (/wollstube-lind\.de/i.test(link.destinationUrl)) {
      oldAddressElsewhere.push(info);
    }
    continue;
  }
  if (link.locked) {
    notChanged.push({ ...info, reason: "Locked; has to be unlocked in the app first." });
    continue;
  }

  const destinationUrl = link.destinationUrl.replace(OLD_ADDRESS, NEW_ADDRESS).trim();
  try {
    const updated = await updateWithRetry(link.id, destinationUrl);
    if (updated.destinationUrl === destinationUrl) {
      changed.push({ shortUrl: link.shortUrl, from: link.destinationUrl, to: updated.destinationUrl });
    } else {
      notChanged.push({ ...info, reason: `After the change the link goes to ${updated.destinationUrl}.` });
    }
  } catch (error) {
    notChanged.push({ ...info, reason: error.message });
  }
}

return {
  linksChecked: links.size,
  changedCount: changed.length,
  changed,
  notChangedCount: notChanged.length,
  notChanged,
  // Active links to other sites that have the old address somewhere inside; left alone.
  oldAddressElsewhere,
};
