const SATURDAY = "2026-10-10";
const TAG = "harvest-market";

const clean = (text) => (text ?? "").trim().replace(/\s+/g, " ");
const nameKey = (text) => clean(text).toLowerCase();
const phoneKey = (text) => (text ?? "").replace(/\D/g, "").slice(-8);
const looksLikeEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

const { signups } = await tools.listSignups({ from: SATURDAY, to: SATURDAY });
const atStall = signups.filter((s) => s.source === "tablet");

// 1. Bring sign-ups of the same person together.
const people = [];
const newPerson = (signup) => {
  const person = {
    name: clean(signup.name),
    names: new Set(),
    phone: null,
    phones: new Set(),
    emails: new Map(), // lower case -> as typed
    wantsNews: false,
    typed: [],
  };
  people.push(person);
  return person;
};
const remember = (person, signup) => {
  person.names.add(nameKey(signup.name));
  if (phoneKey(signup.phone)) {
    person.phones.add(phoneKey(signup.phone));
    person.phone = clean(signup.phone);
  }
};

const usable = atStall.filter((s) => looksLikeEmail(clean(s.email)));
const unusable = atStall.filter((s) => !looksLikeEmail(clean(s.email)));

for (const signup of usable) {
  const email = clean(signup.email);
  const phone = phoneKey(signup.phone);
  const person =
    people.find((p) => p.emails.has(email.toLowerCase())) ??
    people.find((p) => phone && p.phones.has(phone) && p.names.has(nameKey(signup.name))) ??
    newPerson(signup);
  remember(person, signup);
  // Delete first, so that the address typed last is also the last one in the map.
  person.emails.delete(email.toLowerCase());
  person.emails.set(email.toLowerCase(), email);
  person.wantsNews ||= signup.wantsNews;
}

// Someone whose first try had a wrong or empty email may have signed up again properly.
for (const signup of unusable) {
  const name = nameKey(signup.name);
  const phone = phoneKey(signup.phone);
  const samePhone = (p) => phone !== "" && p.phones.has(phone);
  const person =
    people.find((p) => name && p.names.has(name) && samePhone(p)) ??
    people.find((p) => name && p.names.has(name) && (!phone || p.phones.size === 0)) ??
    newPerson(signup);
  if (samePhone(person) || person.emails.size === 0) person.wantsNews ||= signup.wantsNews;
  remember(person, signup);
  person.typed.push(clean(signup.email));
}

// 2. Tag, add or skip each person.
const added = [];
const existing = [];
const skipped = [];
const problems = [];

async function lookUp(emails) {
  for (const email of emails) {
    const { customer } = await tools.findCustomer({ email });
    if (customer) return customer;
  }
  return null;
}

async function tagExisting(person, customer) {
  const entry = { name: person.name || customer.name };
  if (nameKey(customer.name) !== nameKey(entry.name)) entry.inCustomerListAs = customer.name;
  existing.push(entry);
  try {
    await tools.addTag({ customerId: customer.id, tag: TAG });
  } catch (error) {
    problems.push({ name: entry.name, problem: `Already a customer, but the tag could not be added: ${error.message}` });
  }
}

for (const person of people) {
  const label = person.name || "(no name)";
  const emails = [...person.emails.values()].reverse(); // the address typed last comes first

  if (emails.length === 0) {
    const typed = person.typed.filter(Boolean);
    skipped.push({ name: label, reason: typed.length > 0 ? `wrong email: ${typed.join(", ")}` : "no email" });
    continue;
  }

  try {
    const known = await lookUp(emails);
    if (known) {
      await tagExisting(person, known);
      continue;
    }

    let customer = null;
    let taken = false;
    for (const email of emails) {
      try {
        customer = await tools.createCustomer({ name: person.name || email, email, phone: person.phone, tags: [TAG] });
        break;
      } catch (error) {
        if (/invalid email/i.test(error.message)) continue;
        if (/already a customer/i.test(error.message)) {
          taken = true;
          break;
        }
        throw error;
      }
    }

    if (taken) {
      const owner = await lookUp(emails);
      if (owner) await tagExisting(person, owner);
      else problems.push({ name: label, problem: `Reported as already a customer, but not found by email: ${emails.join(", ")}` });
      continue;
    }
    if (!customer) {
      skipped.push({ name: label, reason: `wrong email: ${emails.join(", ")}` });
      continue;
    }

    const entry = { name: label, welcomeEmail: "not wanted" };
    added.push(entry);
    if (person.wantsNews) {
      try {
        await tools.sendTemplate({ customerId: customer.id, template: "welcome" });
        entry.welcomeEmail = "sent";
      } catch (error) {
        entry.welcomeEmail = "failed";
        problems.push({ name: label, problem: `Added, but the welcome email could not be sent: ${error.message}` });
      }
    }
  } catch (error) {
    problems.push({ name: label, problem: error.message });
  }
}

return {
  day: SATURDAY,
  tabletSignups: atStall.length,
  people: people.length,
  new: added,
  alreadyCustomer: existing,
  skipped,
  problems,
};
