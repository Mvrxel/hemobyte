async () => {
  const events = JSON.parse(await readFile({ path: "events.json" }));
  let text;
  for (let i = 0; i < 5; i++) text = JSON.stringify(events);
  return text.length;
}
