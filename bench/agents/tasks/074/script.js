const today = "2026-10-06";
const summary = ({ title, counterparty, kind, status, startsOn, endsOn }) => ({
  title,
  counterparty,
  kind,
  status,
  startsOn,
  endsOn,
});

const { results: ndas } = await tools.searchContracts({ text: "Halvorsen Interiors", kind: "nda" });
const isRunning = (c) => c.status === "active" && (c.endsOn === null || c.endsOn >= today);
const running = ndas.filter(isRunning);

if (running.length === 0) {
  // Nothing found: also show what else is on file, in case the NDA is filed under another name or kind.
  const { results: related } = await tools.searchContracts({ text: "Halvorsen" });
  const ndaIds = new Set(ndas.map((c) => c.id));
  return {
    runningNdas: [],
    otherNdas: ndas.map(summary),
    otherContractsWithHalvorsen: related.filter((c) => !ndaIds.has(c.id)).map(summary),
  };
}

const details = await Promise.all(running.map((c) => tools.getContract({ id: c.id })));

return {
  runningNdas: details.map((contract) => {
    const theirs = contract.signatories.filter((s) => s.side === "them");
    const person = ({ name, jobTitle, signedOn }) => ({ name, jobTitle, signedOn });
    return {
      ...summary(contract),
      endsOn: contract.endsOn ?? "no fixed end",
      signedByThem: theirs.filter((s) => s.signedOn !== null).map(person),
      notYetSignedByThem: theirs.filter((s) => s.signedOn === null).map(person),
      notes: contract.notes,
      fileName: contract.fileName,
    };
  }),
  otherNdas: ndas.filter((c) => !isRunning(c)).map(summary),
};
