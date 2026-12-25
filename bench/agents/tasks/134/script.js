const TODAY = "2026-04-22";

const { suppliers } = await tools.listSuppliers({});

// An end date that is still to come means that the practice works with the supplier until then.
const current = suppliers.filter(
  (supplier) => supplier.handlesPatientData && (supplier.endedOn === null || supplier.endedOn >= TODAY)
);
const unsigned = current.filter((supplier) => supplier.processingAgreement !== "signed");

return {
  currentSuppliersWithPatientData: current.length,
  withoutSignedAgreementCount: unsigned.length,
  withoutSignedAgreement: unsigned.map((supplier) => ({
    name: supplier.name,
    service: supplier.service,
    agreement: supplier.processingAgreement === "sent" ? "sent, waiting for the supplier's signature" : "no agreement yet",
    contactName: supplier.contactName,
    contactEmail: supplier.contactEmail,
    supplierSince: supplier.supplierSince,
    endsOn: supplier.endedOn,
  })),
};
