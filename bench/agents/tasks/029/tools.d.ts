type ContractType =
  /** An agreement under which departments place orders as they need them, up to a maximum value */
  | "framework"
  /** An agreement for one defined job or service */
  | "contract";

/** `active` means signed and running today. `expired` means past its end date. `terminated` means ended early. */
type ContractStatus = "draft" | "active" | "expired" | "terminated";

type Category =
  | "furniture" | "it" | "construction" | "cleaning" | "catering" | "transport"
  | "professional_services" | "utilities" | "social_care" | "print_and_post";

interface ContractSummary {
  id: string;
  /** The council's own contract number, such as "NCC/2023/017" */
  reference: string;
  title: string;
  category: Category;
  type: ContractType;
  status: ContractStatus;
  supplierName: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD, last day of the contract */
  endDate: string;
}

interface Contract extends ContractSummary {
  description: string;
  supplierCompanyNumber: string | null;
  /** The most that may be ordered over the whole term, in GBP without VAT. `null` if no maximum was agreed. */
  maximumValue: number | null;
  /** Value of all orders placed so far, invoiced or not, in GBP without VAT */
  orderedValue: number;
  contractManager: { name: string; email: string };
  extensionOption: string | null;
}

declare const tools: {
  /**
   * Searches the council's contract register. Finds contracts that contain every word of `query` in the title, description,
   * category or supplier name; upper and lower case are the same, and "chair" also finds "chairs". Returns at most 20 matches, newest start date first.
   */
  searchContracts(input: { query: string; type?: ContractType; status?: ContractStatus }): Promise<{ contracts: ContractSummary[] }>;

  /** Returns one contract with all its details. Throws an error if the id does not exist. */
  getContract(input: { id: string }): Promise<Contract>;
};
