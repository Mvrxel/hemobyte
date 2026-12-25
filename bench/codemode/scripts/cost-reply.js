async () => {
  const events = await listEvents({ page: 1 });
  return events.length;
}
