interface TravelTransaction {
  id: string;
  /** Sale and refund of the same booking share this number. */
  bookingNumber: string;
  kind: "sale" | "refund";
  product: "air" | "hotel" | "rail" | "car";
  supplier: string;
  travellerName: string;
  /** Null when the booker left the field empty. */
  costCentreId: string | null;
  /** Day the trip starts, YYYY-MM-DD. */
  departureDate: string;
  /** Day the sale or refund was booked, YYYY-MM-DD. */
  transactionDate: string;
  /** Pounds sterling including VAT. Refunds are negative. */
  amount: number;
}

interface CostCentre {
  id: string;
  name: string;
  division: string;
  manager: string;
  active: boolean;
}

declare const tools: {
  /** Lists transactions from the travel agency's data feed by departure date (both ends included), oldest departure first, 50 per page. */
  listTravelTransactions(input: {
    departureFrom: string;
    departureTo: string;
    product?: TravelTransaction["product"];
    /** Starts at 1. */
    page?: number;
  }): Promise<{ transactions: TravelTransaction[]; page: number; totalPages: number }>;

  /** Lists all cost centres of the company, including closed ones. */
  listCostCentres(input: {}): Promise<{ costCentres: CostCentre[] }>;
};
