interface Box {
  /** The number written on the box. */
  number: number;
  label: string;
  /** What is in the box, as typed in while packing. */
  contents: string[];
  /** Where the box stands in the unit. `level` 1 is on the floor. `null` once the box has left the unit. */
  place: { side: "left" | "right" | "back"; stack: number; level: number } | null;
  weightKg: number | null;
  fragile: boolean;
  packedBy: string;
  packedOn: string;
  /** Day the box was taken out of the storage unit for good, `null` if it is still there. */
  removedOn: string | null;
  note: string | null;
}

declare const tools: {
  /** Returns all boxes of the family's storage unit, by box number, including boxes that were taken out. */
  listBoxes(input: {}): Promise<{ unit: string; site: string; boxes: Box[] }>;
};
