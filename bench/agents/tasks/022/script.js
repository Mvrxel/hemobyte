const today = "2026-04-14";

const { employees } = await tools.searchDirectory({ office: "Rotterdam" });

const firstAiders = employees
  .filter(
    (employee) =>
      employee.floor === 4 &&
      employee.status === "active" &&
      employee.safetyRoles.some(
        (role) => role.role === "first_aider" && role.certifiedUntil !== null && role.certifiedUntil >= today,
      ),
  )
  .map((employee) => ({
    name: employee.fullName,
    extension: employee.extension,
    // Only needed for people without a desk phone.
    ...(employee.extension === null && { mobile: employee.mobile }),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

return { firstAiders };
