interface NewHire {
  id: string;
  fullName: string;
  jobTitle: string;
  department: string;
  /** First working day, YYYY-MM-DD. */
  startsOn: string;
  workplace: "office" | "remote";
  /** Staff id of the line manager, `null` if none has been named yet. */
  managerId: string | null;
  /** Staff id of the HR partner who looks after this person. */
  hrPartnerId: string;
  /** `withdrawn` means that the person will not start after all. */
  status: "confirmed" | "withdrawn";
  weeklyHours: number;
}

interface ChecklistItem {
  id: string;
  title: string;
  /** Who does it. For `team`, see `teamId`; for the other two, look at the new hire. */
  responsible: "manager" | "hr_partner" | "team";
  /** Id of the team in charge, set only if `responsible` is `team`. Can be used as the assignee of a task. */
  teamId: string | null;
  /** Due date in calendar days from the first working day: 0 is the first day itself, negative numbers are before it. */
  dueInDays: number;
  /** Which new hires the item is for. */
  appliesTo: "everyone" | "office_only" | "remote_only";
}

interface Task {
  id: string;
  newHireId: string;
  title: string;
  assigneeId: string;
  dueOn: string;
  status: "open" | "done";
}

declare const tools: {
  /** Lists people with a first working day in the given period, both days included (YYYY-MM-DD). */
  listNewHires(input: { startsFrom: string; startsTo: string }): Promise<{ newHires: NewHire[] }>;

  /** Lists the checklists of the HR department, without their items. */
  listChecklists(input: {}): Promise<{ checklists: { id: string; name: string; itemCount: number; updatedOn: string }[] }>;

  /** Gets a checklist with its items. */
  getChecklist(input: { checklistId: string }): Promise<{ id: string; name: string; items: ChecklistItem[] }>;

  /** Creates one open task for a new hire. The assignee is the id of a staff member or of a team and is notified by email. `dueOn` is YYYY-MM-DD. */
  createTask(input: { newHireId: string; title: string; assigneeId: string; dueOn: string }): Promise<Task>;
};
