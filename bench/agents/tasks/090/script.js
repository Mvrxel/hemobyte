const HOLIDAY_CELSIUS = 12;
const RETRY_WAITS_MS = [500, 1500, 3000, 6000];

const messageOf = (error) => String(error?.message ?? error);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Only "Hub busy" is worth another try.
const withRetry = async (command) => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await command();
    } catch (error) {
      if (!/busy/i.test(messageOf(error)) || attempt >= RETRY_WAITS_MS.length) throw error;
      await sleep(RETRY_WAITS_MS[attempt]);
    }
  }
};

const devices = [];
let page = 1;
while (page !== null) {
  const current = page;
  const result = await withRetry(() => tools.listDevices({ page: current }));
  devices.push(...result.devices);
  page = result.nextPage;
}

// Why a light or plug has to stay as it is, or null if it can be switched off.
const reasonToKeep = (device) => {
  const name = device.name.toLowerCase();
  const room = device.room.toLowerCase();
  if (/aquari/.test(`${name} ${room}`) || /fish ?tank|\bfish\b/.test(name)) return "aquarium";
  if (device.type !== "plug") return null;
  if (/freez/.test(name)) return "freezer";
  if (/pump/.test(name) && /pond/.test(`${name} ${room}`)) return "pond pump";
  // Switching off the wrong one of these does harm, so leave them on and tell the user.
  const maybePond = /\bpond\b/.test(name) && !/light|lamp|lantern/.test(name);
  const maybePump = /\bpump\b/.test(name) && !/heat pump/.test(name);
  if (maybePond || maybePump || /\btank\b/.test(name)) return "unclear, may belong to the pond or the aquarium";
  return null;
};

const switchable = devices.filter((d) => d.type === "light" || d.type === "plug");
const kept = switchable.filter((d) => reasonToKeep(d) !== null);
const toSwitchOff = switchable.filter((d) => d.on === true && reasonToKeep(d) === null);
const thermostats = devices.filter((d) => d.type === "thermostat");
const toSet = thermostats.filter((d) => d.targetCelsius !== HOLIDAY_CELSIUS);

const switchedOff = [];
const radiatorsSet = [];
const failed = [];

// One command at a time, so that the hub has less to do.
for (const device of toSwitchOff) {
  const row = { room: device.room, name: device.name, type: device.type };
  try {
    const state = await withRetry(() => tools.switchDevice({ deviceId: device.id, on: false }));
    if (state.on === false) switchedOff.push(row);
    else failed.push({ ...row, toDo: "switch off", error: "The hub still reports it as on" });
  } catch (error) {
    failed.push({ ...row, toDo: "switch off", error: messageOf(error) });
  }
}

for (const device of toSet) {
  const row = { room: device.room, name: device.name, type: device.type };
  const toDo = `set to ${HOLIDAY_CELSIUS} degrees`;
  try {
    const state = await withRetry(() =>
      tools.setThermostat({ deviceId: device.id, targetCelsius: HOLIDAY_CELSIUS }),
    );
    if (state.targetCelsius === HOLIDAY_CELSIUS) radiatorsSet.push({ ...row, before: device.targetCelsius });
    else failed.push({ ...row, toDo, error: `The hub still reports ${state.targetCelsius} degrees` });
  } catch (error) {
    failed.push({ ...row, toDo, before: device.targetCelsius, error: messageOf(error) });
  }
}

failed.sort((a, b) => a.room.localeCompare(b.room) || a.name.localeCompare(b.name));

return {
  failedCount: failed.length,
  failed,
  switchedOffCount: switchedOff.length,
  switchedOff,
  radiatorsSetCount: radiatorsSet.length,
  radiatorsSet,
  radiatorsAlreadyAt12: thermostats.length - toSet.length,
  // Not touched. `on: false` here means that, for example, the freezer is off right now.
  leftAlone: kept.map((d) => ({ room: d.room, name: d.name, on: d.on, reason: reasonToKeep(d) })),
};
