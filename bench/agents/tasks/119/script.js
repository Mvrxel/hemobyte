const TODAY = "2026-06-11";
const AUDIT_START = "2026-06-15";

const [{ systems }, { suppliers }] = await Promise.all([tools.listSystems({}), tools.listSuppliers({})]);

const relevant = systems.filter(
  (system) => system.lifecycle === "live" && system.personalData !== "none" && system.supplierId !== null
);

const supplierIds = [...new Set(relevant.map((system) => system.supplierId))];
const dpaBySupplier = new Map(
  await Promise.all(
    supplierIds.map(async (supplierId) => {
      const { agreements } = await tools.listAgreements({ supplierId });
      const dpas = agreements.filter((agreement) => agreement.type === "dpa");
      const signed = dpas.filter((dpa) => dpa.signedOn !== null);
      const unsigned = dpas.filter((dpa) => dpa.signedOn === null);
      const isValidOn = (day) => signed.some((dpa) => dpa.validUntil === null || dpa.validUntil >= day);
      const lastValidDay = signed.map((dpa) => dpa.validUntil).filter((day) => day !== null).sort().at(-1) ?? null;

      let status;
      if (isValidOn(TODAY)) status = "valid";
      else if (signed.length > 0) status = "expired";
      else if (unsigned.length > 0) status = "unsigned";
      else status = "missing";

      return [
        supplierId,
        {
          status,
          lastValidDay,
          endsBeforeAudit: status === "valid" && !isValidOn(AUDIT_START),
          newOneWaitingForSignature: status !== "unsigned" && unsigned.length > 0,
        },
      ];
    })
  )
);

const affected = relevant.filter((system) => {
  const dpa = dpaBySupplier.get(system.supplierId);
  return dpa.status !== "valid" || dpa.endsBeforeAudit;
});

const ownerIds = [...new Set(affected.map((system) => system.ownerId).filter((id) => id !== null))];
const owners = new Map(
  await Promise.all(
    ownerIds.map(async (personId) => {
      try {
        const person = await tools.getPerson({ personId });
        return [personId, { ownerName: person.name, ownerEmail: person.email }];
      } catch (error) {
        return [personId, { ownerName: null, ownerEmail: null, ownerNote: `Lookup of ${personId} failed: ${error.message}` }];
      }
    })
  )
);

const supplierNames = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]));
const toRow = (system) => {
  const dpa = dpaBySupplier.get(system.supplierId);
  const owner =
    system.ownerId === null
      ? { ownerName: null, ownerEmail: null, ownerNote: "No owner registered" }
      : owners.get(system.ownerId);
  return {
    system: system.name,
    supplier: supplierNames.get(system.supplierId) ?? system.supplierId,
    ...owner,
    agreement: dpa.status,
    lastValidDay: dpa.lastValidDay,
    newOneWaitingForSignature: dpa.newOneWaitingForSignature,
    personalData: system.personalData,
  };
};

return {
  systemsChecked: relevant.length,
  withoutValidAgreement: affected
    .filter((system) => dpaBySupplier.get(system.supplierId).status !== "valid")
    .map(toRow),
  // Still valid today, but no longer when the audit starts on Monday
  endsBeforeAudit: affected.filter((system) => dpaBySupplier.get(system.supplierId).endsBeforeAudit).map(toRow),
};
