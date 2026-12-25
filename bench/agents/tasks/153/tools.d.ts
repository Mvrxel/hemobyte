interface Sale {
  id: string;
  /** Date and time at the club, without offset, such as 2026-04-11T10:32:00 */
  soldAt: string;
  items: { name: string; quantity: number; unitPrice: number }[];
  /** Name of the discount button that was pressed at the till, or null. The amount is what was taken off the whole sale, in pounds. */
  discount: { name: "Member 15%" | "Junior 25%" | "End of line"; amount: number } | null;
  /** What was paid, in pounds, after the discount. */
  total: number;
  paidWith: "card" | "cash";
  /** As typed at the till. Always filled in for the member and junior discounts, otherwise null if nobody asked. The till does not check it against the membership list. */
  customer: { name: string; email: string } | null;
}

interface Member {
  /** Such as "HV-0412" */
  membershipNumber: string;
  name: string;
  email: string | null;
  type: "adult" | "junior" | "family" | "social";
  joinedOn: string;
  /** The times the subscription has been paid for, oldest first. Dates are YYYY-MM-DD, both days included. */
  paidPeriods: { from: string; to: string }[];
}

declare const tools: {
  /** Lists the sales of the club shop between two days (YYYY-MM-DD, both included), oldest first, 20 per page. Pass `nextCursor` as `cursor` to go on; it is null on the last page. */
  listSales(input: { from: string; to: string; cursor?: string }): Promise<{ sales: Sale[]; nextCursor: string | null }>;

  /** Returns the whole membership list, people who have left included. */
  listMembers(input: {}): Promise<{ members: Member[] }>;
};
