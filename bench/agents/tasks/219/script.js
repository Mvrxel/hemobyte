// Monday 13 April 2026, 00:00 in the UK (BST, UTC+1).
const SINCE = Date.parse("2026-04-12T23:00:00Z");

// Brings a phone number into the form "447700900000", however it was typed.
function normalisePhone(raw) {
  let number = raw;
  const international = /^\D*\+/.test(number) || /^\D*0\D*0/.test(number);
  if (international) number = number.replace(/\(\s*0\s*\)/g, "");
  let digits = number.replace(/\D/g, "");
  if (international) {
    if (!/^\D*\+/.test(number)) digits = digits.replace(/^00/, "");
    return digits.startsWith("44") ? `44${digits.slice(2).replace(/^0+/, "")}` : digits;
  }
  if (digits.startsWith("0")) return `44${digits.slice(1)}`;
  if (digits.startsWith("44") && digits.length >= 12) return `44${digits.slice(2).replace(/^0+/, "")}`;
  if (digits.length <= 10) return `44${digits}`;
  return digits;
}

// Returns the rest of the first line that starts with the given field name.
function field(text, name) {
  const match = text.match(new RegExp(`^[^\\S\\r\\n]*${name}[^\\S\\r\\n]*:([^\\r\\n]*)`, "im"));
  return match ? match[1].trim() : null;
}

function phonesIn(line) {
  const candidates = line.match(/(?:\(?\+|\()?\s*\d[\d\s().‐-―-]*/g) ?? [];
  return candidates.filter((candidate) => candidate.replace(/\D/g, "").length >= 7).map(normalisePhone);
}

async function readEnquiries() {
  const mails = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listMails({ label: "Flat 12B", page });
    for (const mail of result.mails) mails.set(mail.id, mail);
    page = result.nextPage;
  }
  return [...mails.values()];
}

const [mails, { chats }] = await Promise.all([readEnquiries(), tools.listChats({})]);

const enquiriesByPhone = new Map();
const enquiriesWithoutReadableNumber = [];
for (const mail of mails) {
  const text = mail.text.replace(/[​-‏‪-‮⁠﻿]/g, "");
  const name = field(text, "Name");
  const phoneLine = field(text, "Phone");
  const phones = phonesIn(phoneLine ?? "");
  if (phones.length === 0) {
    if (name !== null || phoneLine !== null) {
      enquiriesWithoutReadableNumber.push({ name, phoneLine, receivedAt: mail.receivedAt });
    }
    continue;
  }
  for (const phone of new Set(phones)) {
    if (!enquiriesByPhone.has(phone)) enquiriesByPhone.set(phone, []);
    enquiriesByPhone.get(phone).push({ name, receivedAt: mail.receivedAt });
  }
}

const ukTime = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

const people = chats
  .filter((chat) => !chat.contactName && chat.lastIncomingAt !== null && Date.parse(chat.lastIncomingAt) >= SINCE)
  .sort((a, b) => Date.parse(b.lastIncomingAt) - Date.parse(a.lastIncomingAt))
  .map((chat) => {
    const enquiries = enquiriesByPhone.get(normalisePhone(chat.phone)) ?? [];
    const names = new Map();
    for (const { name } of enquiries) {
      if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
    }
    return {
      phone: chat.phone,
      enquiryFound: enquiries.length > 0,
      // More than one name means that several enquiries gave the same number.
      names: [...names.values()],
      lastMessage: chat.lastIncomingText ?? "(no text in the last message)",
      sentAtUkTime: ukTime(chat.lastIncomingAt),
    };
  });

return {
  since: "Monday 13 April 2026, UK time",
  people,
  mailsReadUnderLabel: mails.length,
  enquiriesWithoutReadableNumber,
};
