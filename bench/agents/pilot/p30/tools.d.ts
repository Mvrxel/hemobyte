interface LibraryCard {
  id: string;
  holder: string;
  kind: "adult" | "child";
  /** Calendar date, YYYY-MM-DD. */
  validUntil: string;
  /** Unpaid fees in pounds. */
  feesDue: number;
}

interface Loan {
  id: string;
  cardId: string;
  title: string;
  author: string | null;
  medium: "book" | "audiobook" | "dvd" | "game";
  /** Calendar date, YYYY-MM-DD. */
  borrowedOn: string;
  /** Last day to bring it back, YYYY-MM-DD. */
  dueOn: string;
  /** How often this loan has been renewed so far. A loan can be renewed twice at most. */
  renewals: number;
  branch: string;
}

declare const tools: {
  /** Lists the library cards in the family account. */
  listCards(input: {}): Promise<{ cards: LibraryCard[] }>;

  /** Lists what is currently out on one card, also what is overdue, in order of the loan id, 10 per page, starting with page 1. `nextPage` is null on the last page. Fails if the card does not exist. */
  listLoans(input: { cardId: string; page?: number }): Promise<{ loans: Loan[]; nextPage: number | null }>;

  /**
   * Renews one loan and returns it with its new due date, 28 days from today. Overdue loans can be renewed too.
   * Fails with "Cannot be renewed: reserved by another reader" or "Cannot be renewed: renewal limit reached" if the library does not allow it, and with "Loan not found" for a wrong id.
   * Now and then it fails with "Service temporarily unavailable". Nothing has been renewed then, and the same request can be sent again.
   */
  renewLoan(input: { loanId: string }): Promise<Loan>;
};
