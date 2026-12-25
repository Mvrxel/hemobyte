const { services } = await tools.listServices({});
const describe = ({ name, status, address }) => ({ name, status, address });

const matches = services.filter((service) => /minecraft/i.test(service.name));

// "stopped" means switched off on purpose, so that is not the frozen one.
// The server the kids play on has an address, unlike helpers such as a backup.
let candidates = matches.filter((service) => service.status !== "stopped");
if (candidates.length > 1) {
  const withAddress = candidates.filter((service) => service.address !== null);
  if (withAddress.length > 0) candidates = withAddress;
}
if (candidates.length > 1) {
  const frozen = candidates.filter((service) => service.status === "not_responding");
  if (frozen.length > 0) candidates = frozen;
}

if (candidates.length !== 1) {
  let problem = "Several Minecraft servers could be meant.";
  if (matches.length === 0) problem = "There is no service with Minecraft in its name.";
  else if (candidates.length === 0) problem = "The Minecraft server is not frozen, it was switched off on purpose.";
  return {
    restarted: false,
    posted: false,
    problem,
    services: (matches.length > 0 ? matches : services).map(describe),
  };
}

const before = candidates[0];
let after;
try {
  after = await tools.restartService({ serviceId: before.id });
} catch (error) {
  return { restarted: false, posted: false, problem: error.message, service: describe(before) };
}

const result = { restarted: true, posted: false, statusBefore: before.status, service: describe(after) };
if (after.status !== "running") {
  return { ...result, problem: "The server is not running after the restart, so nothing was posted." };
}

const address = after.address ?? before.address;
if (!address) {
  return { ...result, problem: "The server is back up but has no address on the dashboard, so nothing was posted." };
}

try {
  const message = await tools.postToChat({
    chat: "Family",
    text: `The Minecraft server is back up, you can play again! Type in this address: ${address}`,
  });
  return { ...result, posted: true, message: { chat: message.chat, text: message.text } };
} catch (error) {
  return { ...result, problem: `The server is back up, but posting in the Family chat failed: ${error.message}` };
}
