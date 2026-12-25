const { projects } = await tools.searchProjects({ query: "Dalton Hall" });
const roofProjects = projects.filter((p) => /roof/i.test(p.name));
const replacements = roofProjects.filter((p) => /replac/i.test(p.name));
const candidates = replacements.length > 0 ? replacements : roofProjects;

if (candidates.length === 0) {
  return {
    problem: "No roof project found for Dalton Hall.",
    daltonHallProjects: projects.map((p) => ({ code: p.code, name: p.name, status: p.status })),
  };
}

const sum = (orders) => orders.reduce((total, o) => total + Math.round(o.amount * 100), 0) / 100;
const brief = (o) => ({ number: o.number, title: o.title, amount: o.amount, status: o.status });

const results = await Promise.all(
  candidates.map(async (project) => {
    const { changeOrders } = await tools.listChangeOrders({ projectId: project.id });
    const approved = changeOrders.filter((o) => o.status === "approved");
    const undecided = changeOrders.filter((o) => o.status === "submitted" || o.status === "draft");
    const contingency = project.budget.contingency;
    const approvedTotal = sum(approved);
    const left = Math.round((contingency - approvedTotal) * 100) / 100;
    return {
      code: project.code,
      name: project.name,
      status: project.status,
      startDate: project.startDate,
      originalContingency: contingency,
      approvedChangeOrdersTotal: approvedTotal,
      contingencyLeft: left,
      percentLeft: contingency === 0 ? null : Math.round((left / contingency) * 1000) / 10,
      approvedChangeOrders: approved.map(brief),
      notYetDecided: { total: sum(undecided), changeOrders: undecided.map(brief) },
    };
  })
);

return { currency: "CAD before tax", matchingProjects: results.length, projects: results };
