interface Team { id: string; name: string; leadAgentId: string }

interface Agent {
  id: string;
  name: string;
  /** Every agent belongs to one team. */
  teamId: string;
  startedOn: string;
  workload: "full_time" | "part_time";
}

interface SurveyResponse {
  id: string;
  ticketId: string;
  /** Agent who solved the ticket, or null when the customer found the answer without an agent. */
  agentId: string | null;
  channel: "phone" | "chat" | "email";
  /** From 1 (very unhappy) to 5 (very happy). Null when the customer only left a comment. */
  score: 1 | 2 | 3 | 4 | 5 | null;
  comment: string | null;
  /** Local calendar day. */
  submittedOn: string;
}

declare const tools: {
  /** Lists the teams of the contact centre. */
  listTeams(input: {}): Promise<{ teams: Team[] }>;

  /** Lists the agents of one team, or of all teams when no team is given. */
  listAgents(input: { teamId?: string }): Promise<{ agents: Agent[] }>;

  /** Lists answers to the satisfaction survey that came in between two dates, both included, oldest first, 100 per page. `nextPage` is null on the last page. */
  listSurveyResponses(input: { from: string; to: string; page?: number }): Promise<{ responses: SurveyResponse[]; total: number; nextPage: number | null }>;
};
