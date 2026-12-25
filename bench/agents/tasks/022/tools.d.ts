interface SafetyRole {
  role: "first_aider" | "fire_warden" | "evacuation_chair_operator";
  /** Last day on which the certificate is valid, YYYY-MM-DD. `null` if no certificate is on file. */
  certifiedUntil: string | null;
}

interface Employee {
  id: string;
  fullName: string;
  jobTitle: string;
  department: string;
  office: "Rotterdam" | "Utrecht" | "Antwerp";
  /** Floor of the person's desk. `null` for people without a fixed desk. */
  floor: number | null;
  /** Internal phone extension, four digits. `null` if the person has no desk phone. */
  extension: string | null;
  mobile: string | null;
  email: string;
  /** Status today. `on_leave` covers holidays, sick leave and parental leave. */
  status: "active" | "on_leave";
  safetyRoles: SafetyRole[];
}

declare const tools: {
  /** Searches the staff directory. Filters can be combined; `name` matches any part of the full name. Returns all matches, sorted by employee id. */
  searchDirectory(input: { name?: string; office?: Employee["office"]; department?: string }): Promise<{ employees: Employee[] }>;
};
