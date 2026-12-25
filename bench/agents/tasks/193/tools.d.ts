/** "owner" can do everything, also manage who has access. "admin" can change settings. "member" can use the service. */
type Role = "owner" | "admin" | "member";

interface Member {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  /** ISO date and time in UTC, null if the person has never signed in. */
  lastSeenAt: string | null;
}

interface Service {
  id: string;
  name: string;
  kind: "server" | "service";
  /** Everyone who has access. A service can have several owners and always has at least one. */
  members: { memberId: string; role: Role }[];
}

interface ApiToken {
  id: string;
  name: string;
  serviceId: string;
  /** ISO date and time in UTC, null if it was never used. */
  lastUsedAt: string | null;
}

declare const tools: {
  /** Finds people in the team by a part of their name or email address. */
  findMembers(input: { search: string }): Promise<{ members: Member[] }>;

  /** Lists the servers and services of the team with everyone who has access. With `memberId`, only those that this person has access to. */
  listServices(input: { memberId?: string }): Promise<{ services: Service[] }>;

  /** Gives a person a role on a service. Adds the person if they had no access, otherwise changes their role. Other people keep their roles. */
  setRole(input: { serviceId: string; memberId: string; role: Role }): Promise<{ serviceId: string; memberId: string; role: Role }>;

  /** Takes away a person's access to a service. Fails with an error if the person is its only owner. */
  removeMember(input: { serviceId: string; memberId: string }): Promise<{ serviceId: string; memberId: string; removed: true }>;

  /** Revokes all API tokens that a person has made, on all services, and returns the ones that were revoked. */
  revokeTokens(input: { memberId: string }): Promise<{ revoked: ApiToken[] }>;
};
