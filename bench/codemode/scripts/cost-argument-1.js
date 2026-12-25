async () => {
  const events = JSON.parse(await readFile({ path: "events.json" }));
  return await saveEvents({ events: events });
}
