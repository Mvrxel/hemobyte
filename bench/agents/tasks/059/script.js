const { projects } = await tools.listProjects({});

const elmProjects = projects.filter((p) => /\belm\b/i.test(p.name));
if (elmProjects.length === 0) {
  return { error: "No project with Elm in its name", projects: projects.map((p) => p.name) };
}

// If the school has several projects, the one with a budget of about $4.2 million is meant.
const withBudget = elmProjects.filter((p) => Math.round(p.approvedBudgetCents / 10_000_000) === 42);
const chosen = withBudget.length > 0 ? withBudget : elmProjects;

const dollars = (cents) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

const results = await Promise.all(
  chosen.map(async (project) => {
    const { contracts } = await tools.listContracts({ projectId: project.id });
    const signed = await Promise.all(
      contracts
        .filter((c) => c.status === "signed")
        .map(async (contract) => {
          const { changeOrders } = await tools.listChangeOrders({ contractId: contract.id });
          const approved = changeOrders.filter((o) => o.status === "approved");
          return {
            contract,
            approvedCount: approved.length,
            changesCents: sum(approved.map((o) => o.amountCents)),
          };
        }),
    );

    const originalCents = sum(signed.map((s) => s.contract.originalValueCents));
    const changesCents = sum(signed.map((s) => s.changesCents));
    const committedCents = originalCents + changesCents;

    return {
      project: project.name,
      phase: project.phase,
      approvedBudget: dollars(project.approvedBudgetCents),
      signedContracts: dollars(originalCents),
      approvedChangeOrders: dollars(changesCents),
      committed: dollars(committedCents),
      left: dollars(project.approvedBudgetCents - committedCents),
      contracts: signed.map((s) => ({
        number: s.contract.number,
        vendor: s.contract.vendor,
        scope: s.contract.scope,
        original: dollars(s.contract.originalValueCents),
        approvedChangeOrders: s.approvedCount,
        changes: dollars(s.changesCents),
        current: dollars(s.contract.originalValueCents + s.changesCents),
      })),
    };
  }),
);

return { results, allElmProjects: elmProjects.map((p) => p.name) };
