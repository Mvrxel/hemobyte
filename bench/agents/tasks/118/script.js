const { volumes } = await tools.listVolumes({ serverRole: "file" });

const almostFull = volumes
  .filter((volume) => volume.freeGb !== null && volume.freeGb * 10 < volume.sizeGb)
  .sort((a, b) => a.freeGb / a.sizeGb - b.freeGb / b.sizeGb)
  .map((volume) => ({
    server: volume.server,
    drive: volume.driveLetter,
    label: volume.label,
    freeGb: volume.freeGb,
    sizeGb: volume.sizeGb,
    freePercent: Math.round((volume.freeGb / volume.sizeGb) * 1000) / 10,
  }));

// The free space of these is not known, so they could be full as well.
const notReporting = volumes
  .filter((volume) => volume.freeGb === null)
  .map((volume) => ({
    server: volume.server,
    drive: volume.driveLetter,
    label: volume.label,
    sizeGb: volume.sizeGb,
    lastReportAt: volume.lastReportAt,
  }));

return { volumesChecked: volumes.length, almostFull, notReporting };
