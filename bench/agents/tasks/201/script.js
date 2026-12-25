const TODAY = "2026-09-24";
const CHANNEL = "#eprescribing-steering";

// "prescri" finds "e-prescribing", "ePrescribing" and "e-prescription"
const { projects: found } = await tools.searchProjects({ query: "prescri" });
let projects = found.filter((p) => p.phase !== "closed");
const narrowing = [
  (p) => /\be[\s-]?prescri|electronic prescri/i.test(p.name),
  (p) => p.phase === "rollout",
  (p) => /roll-?\s?out/i.test(p.name),
];
for (const test of narrowing) {
  const rest = projects.filter(test);
  if (rest.length > 0) projects = rest;
}
if (projects.length !== 1) {
  return {
    posted: false,
    problem: projects.length === 0 ? "No current e-prescribing project found." : "Several projects could be the e-prescribing rollout.",
    projects: projects.length > 0 ? projects : found,
  };
}
const project = projects[0];

const [{ milestones }, { risks }, { members }] = await Promise.all([
  tools.listMilestones({ projectId: project.id }),
  tools.listRisks({ projectId: project.id, status: "open" }),
  tools.listTeamMembers({ projectId: project.id }),
]);

const nameById = new Map(members.map((m) => [m.id, m.name]));
const ownerOf = (milestone) => {
  if (!milestone.ownerId) return "no owner yet";
  return nameById.get(milestone.ownerId) ?? "owner not in the team list";
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatDate = (date) => {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

const openMilestones = milestones
  .filter((m) => m.status === "open")
  .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
const highRisks = risks
  .filter((r) => r.status === "open" && r.level === "high")
  .sort((a, b) => b.probability * b.impact - a.probability * a.impact);

const milestoneLines = openMilestones.map((m) =>
  `${m.dueDate < TODAY ? "LATE: " : ""}${formatDate(m.dueDate)} – ${m.name} (${ownerOf(m)})`);
const riskLines = highRisks.map((r) => `- ${r.title}`);

const text = [
  "Hello everyone, here is this week's update on the e-prescribing rollout.",
  "",
  "Open milestones",
  ...(milestoneLines.length > 0 ? milestoneLines : ["None"]),
  "",
  "Open risks rated high",
  ...(riskLines.length > 0 ? riskLines : ["None"]),
].join("\n");

const { messageId, channel } = await tools.postMessage({ channel: CHANNEL, text });

return {
  posted: true,
  channel,
  messageId,
  project: project.name,
  text,
  lateMilestones: openMilestones.filter((m) => m.dueDate < TODAY).length,
  milestonesWithoutKnownOwner: openMilestones.filter((m) => !nameById.has(m.ownerId)).map((m) => m.name),
};
