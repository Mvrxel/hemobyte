async () => {
  // Make the mailing list match the CRM: create, update and remove contacts, at most 4 requests at a time
  const [crm, list] = await Promise.all([listCrmContacts({ active: true }), listSubscribers({ list: "newsletter" })]);

  const normalize = (email) => email.trim().toLowerCase();
  const subscribers = new Map(list.subscribers.map((s) => [normalize(s.email), s]));
  const tasks = [];

  for (const contact of crm.contacts) {
    const email = normalize(contact.email);
    const fullName = [contact.firstName, contact.lastName].filter(Boolean).join(" ");
    const existing = subscribers.get(email);
    if (!existing) {
      tasks.push({ type: "create", run: () => createSubscriber({ email, name: fullName, tags: contact.segments }) });
    } else {
      const changes = {};
      if (existing.name !== fullName) changes.name = fullName;
      if (JSON.stringify([...existing.tags].sort()) !== JSON.stringify([...contact.segments].sort())) changes.tags = contact.segments;
      if (Object.keys(changes).length > 0) tasks.push({ type: "update", run: () => updateSubscriber({ id: existing.id, ...changes }) });
      subscribers.delete(email);
    }
  }
  for (const [, orphan] of subscribers) {
    tasks.push({ type: "remove", run: () => deleteSubscriber({ id: orphan.id }) });
  }

  const stats = { create: 0, update: 0, remove: 0, errors: [] };
  const queue = [...tasks];
  const worker = async () => {
    while (queue.length > 0) {
      const task = queue.shift();
      try {
        await task.run();
        stats[task.type]++;
      } catch (e) {
        stats.errors.push(e.message);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, () => worker()));

  return { total: tasks.length, ...stats };
}
