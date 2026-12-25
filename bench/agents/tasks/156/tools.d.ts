interface Rehearsal {
  id: string;
  /** Local time at the theatre, for example "2026-10-12T19:00". */
  startsAt: string;
  endsAt: string;
  venue: string;
  status: "planned" | "cancelled";
  /** The scenes that will be rehearsed. Everybody who plays a part in one of them is called. */
  sceneIds: string[];
  note: string | null;
}

interface Scene {
  id: string;
  /** Act and scene, for example "2.4". */
  number: string;
  title: string;
  /** Ids of the characters who are on stage in this scene. */
  characterIds: string[];
}

interface CastEntry {
  characterId: string;
  characterName: string;
  /** The member who plays the character. One member can play several. */
  memberId: string;
  memberName: string;
}

interface Absence {
  id: string;
  memberId: string;
  /** First and last day on which the member cannot come. Both are included. */
  from: string;
  to: string;
  reason: string | null;
  enteredAt: string;
  /** true if the member took the absence back and can come after all. */
  withdrawn: boolean;
}

declare const tools: {
  /** Lists the rehearsals of the current production from `from` to `to`, both days included, by date. */
  listRehearsals(input: { from: string; to: string }): Promise<Rehearsal[]>;

  /** Lists all scenes of the current production in the order of the play. */
  listScenes(input: {}): Promise<Scene[]>;

  /** Lists all characters of the current production and who plays them. */
  getCast(input: {}): Promise<CastEntry[]>;

  /** Lists the absences that members have entered and that touch the time from `from` to `to`, both days included. Withdrawn ones are in the list too. */
  listAbsences(input: { from: string; to: string }): Promise<Absence[]>;
};
