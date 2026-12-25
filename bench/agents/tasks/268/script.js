// The last 30 complete days. Today (22 April 2026) is not over yet.
const FROM = "2026-03-23";
const TO = "2026-04-21";

const machines = [];
let page = 1;
while (page) {
  const result = await tools.listVirtualMachines({ page });
  machines.push(...result.machines);
  page = result.nextPage;
}

const bigRunning = machines.filter((m) => m.state === "running" && m.vCpus >= 8);
const candidates = bigRunning.filter((m) => m.purpose !== "dr-standby");

const measured = [];
const notMeasured = [];
for (let i = 0; i < candidates.length; i += 10) {
  await Promise.all(
    candidates.slice(i, i + 10).map(async (machine) => {
      try {
        const { days } = await tools.getCpuLoad({ machineId: machine.id, from: FROM, to: TO });
        if (!days.length) {
          notMeasured.push({ name: machine.name, reason: "no CPU data in this period" });
          return;
        }
        measured.push({
          machine,
          days: days.length,
          average: days.reduce((sum, d) => sum + d.averagePercent, 0) / days.length,
          peak: Math.max(...days.map((d) => d.peakPercent)),
        });
      } catch (e) {
        notMeasured.push({ name: machine.name, reason: String(e && e.message) });
      }
    })
  );
}

measured.sort((a, b) => a.average - b.average || b.machine.monthlyCostEur - a.machine.monthlyCostEur);
const lowest = measured.slice(0, 5);
const totalCents = lowest.reduce((sum, x) => sum + Math.round(x.machine.monthlyCostEur * 100), 0);
const round = (n, digits) => Math.round(n * 10 ** digits) / 10 ** digits;

return {
  period: { from: FROM, to: TO },
  lowestFive: lowest.map((x) => ({
    name: x.machine.name,
    averageCpuPercent: round(x.average, 2),
    highestPeakPercent: round(x.peak, 1),
    daysWithData: x.days,
    ownerTeam: x.machine.ownerTeam,
    monthlyCostEur: x.machine.monthlyCostEur,
    vCpus: x.machine.vCpus,
    memoryGb: x.machine.memoryGb,
    purpose: x.machine.purpose,
    region: x.machine.region,
    createdOn: x.machine.createdOn,
  })),
  totalMonthlyCostEur: totalCents / 100,
  nextInLine: measured.slice(5, 6).map((x) => ({ name: x.machine.name, averageCpuPercent: round(x.average, 2) })),
  machinesCompared: measured.length,
  standbyMachinesLeftOut: bigRunning.length - candidates.length,
  notMeasured,
};
