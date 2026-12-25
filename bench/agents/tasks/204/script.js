const MB = 1048576;
const toMB = (bytes) => Math.round((bytes / MB) * 10) / 10;

const mailbox = await tools.getMailbox({});
const ownAddress = mailbox.address.trim().toLowerCase();

// All folders, because deleted mails use up space too. Keyed by id in case new mail shifts the pages.
const messages = new Map();
let page = 1;
while (page) {
  const result = await tools.listMessages({ page });
  for (const m of result.messages) messages.set(m.id, m);
  page = result.nextPage;
}

const senders = new Map();
for (const m of messages.values()) {
  const address = m.from.address.trim().toLowerCase();
  if (m.folder === "sent" || address === ownAddress) continue;
  let sender = senders.get(address);
  if (!sender) {
    // Newest first, so this is the name the sender used last
    sender = { name: m.from.name, address, bytes: 0, mails: 0, deletedBytes: 0 };
    senders.set(address, sender);
  }
  if (!sender.name) sender.name = m.from.name;
  sender.bytes += m.sizeBytes;
  sender.mails += 1;
  if (m.folder === "deleted") sender.deletedBytes += m.sizeBytes;
}

const top5 = [...senders.values()]
  .sort((a, b) => b.bytes - a.bytes)
  .slice(0, 5)
  .map((s) => ({
    name: s.name || s.address,
    address: s.address,
    totalMB: toMB(s.bytes),
    mails: s.mails,
    ofWhichInDeletedFolderMB: toMB(s.deletedBytes),
  }));

const deletedBytes = [...messages.values()]
  .filter((m) => m.folder === "deleted")
  .reduce((sum, m) => sum + m.sizeBytes, 0);

return {
  top5,
  mailbox: {
    usedMB: toMB(mailbox.usedBytes),
    quotaMB: toMB(mailbox.quotaBytes),
    usedPercent: Math.round((mailbox.usedBytes / mailbox.quotaBytes) * 100),
    deletedFolderMB: toMB(deletedBytes),
  },
};
