interface Harvest {
  id: string;
  /** The day it was picked, such as "2026-07-18". */
  date: string;
  /** Chosen from the crop list of the diary, so one crop always has the same name. */
  crop: string;
  variety: string | null;
  bed: string;
  /** Weight in `unit`. */
  amount: number;
  unit: "g" | "kg";
  note: string | null;
}

declare const tools: {
  /** Gets all harvests written down in the garden diary for one calendar year, in order of date. */
  listHarvests(input: { year: number }): Promise<{ harvests: Harvest[] }>;
};
