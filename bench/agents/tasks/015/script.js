// Saturday is 13 June 2026.
const { events } = await tools.listEvents({ from: "2026-06-13", to: "2026-06-13" });

const active = events.filter((event) => event.status !== "cancelled");
const named = active.filter((event) => /\bnora/i.test(event.title));
const sent = named.filter((event) => event.status === "sent");
const parties = [sent, named, active].find((list) => list.length > 0) || [];
if (parties.length === 0) return { problem: "No party found on Saturday 13 June.", events };

const guests = [];
for (const party of parties) {
  const result = await tools.listGuests({ eventId: party.id });
  guests.push(...result.guests.map((guest) => ({ ...guest, party: party.title })));
}

const coming = guests.filter((guest) => guest.reply === "yes");
const hasComment = (guest) => Boolean(guest.comment && guest.comment.trim());
// Some parents only write it in the comment, so those kids are looked up as well.
const relevant = coming.filter((guest) => guest.dietaryNeeds.length > 0 || hasComment(guest));

async function findParents(email) {
  const parents = [];
  let page = 1;
  while (page) {
    const result = await tools.listContacts({ query: email, page });
    // The search also finds longer addresses that contain this one.
    parents.push(...result.contacts.filter((c) => c.emails.some((e) => e.toLowerCase() === email.toLowerCase())));
    page = result.nextPage;
  }
  return parents.map((contact) => {
    const mobiles = contact.phones.filter((phone) => phone.label === "mobile").map((phone) => phone.number);
    return {
      name: contact.name,
      mobile: mobiles.length > 0 ? mobiles.join(" / ") : null,
      ...(mobiles.length === 0 ? { otherPhones: contact.phones } : {}),
    };
  });
}

const parentsByEmail = new Map();
await Promise.all(
  [...new Set(relevant.map((guest) => guest.parentEmail))].map(async (email) => {
    parentsByEmail.set(email, await findParents(email));
  }),
);

const describe = (guest) => ({
  child: guest.childName,
  needs: guest.dietaryNeeds,
  comment: guest.comment,
  // Empty if the address book has no contact with this email address.
  parents: parentsByEmail.get(guest.parentEmail),
  parentEmail: guest.parentEmail,
  ...(parties.length > 1 ? { party: guest.party } : {}),
});

return {
  parties: parties.map(({ title, startsAt, venue, status }) => ({ title, startsAt, venue, status })),
  saidYes: coming.length,
  allergyOrDiet: relevant.filter((guest) => guest.dietaryNeeds.length > 0).map(describe),
  // Nothing ticked, but the parents wrote something: read it for allergies and diets.
  nothingTickedButComment: relevant.filter((guest) => guest.dietaryNeeds.length === 0).map(describe),
};
