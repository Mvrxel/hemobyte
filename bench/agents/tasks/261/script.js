const TODAY = "2026-03-16";
const twoWeeksBefore = (day) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 14);
  return date.toISOString().slice(0, 10);
};

const { sites } = await tools.listSites({ wave: 2 });

const created = [];
const skipped = [];
const failed = [];

for (const site of sites) {
  if (site.status === "postponed") {
    skipped.push({ school: site.name, reason: "postponed" });
    continue;
  }
  if (site.status === "installed") {
    skipped.push({ school: site.name, reason: "already installed", installationDate: site.installationDate });
    continue;
  }
  if (site.installationDate === null) {
    skipped.push({ school: site.name, reason: "no installation date, so no due date", status: site.status });
    continue;
  }

  const dueDate = twoWeeksBefore(site.installationDate);
  try {
    const task = await tools.createTask({
      title: `Site survey ${site.name}`,
      siteId: site.id,
      assigneeId: site.technicianId,
      dueDate,
    });
    created.push({
      taskId: task.id,
      title: task.title,
      installationDate: site.installationDate,
      dueDate: task.dueDate,
      assigneeId: task.assigneeId,
      dueDateAlreadyPast: dueDate < TODAY,
    });
  } catch (error) {
    failed.push({ school: site.name, dueDate, error: error.message });
  }
}

return { schoolsInWave: sites.length, created, skipped, failed };
