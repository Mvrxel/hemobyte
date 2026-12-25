async () => {
  const text = await readFile({ path: "events.json" });
  let events;
  for (let i = 0; i < 1; i++) events = JSON.parse(text);
  return events.length;
}
