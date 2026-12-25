interface Camera {
  id: string;
  name: string;
  model: string;
  batteryPercent: number;
  /** Free space on the memory card. */
  freeMegabytes: number;
}

interface Clip {
  id: string;
  cameraId: string;
  /** Local time at the camera, such as "2026-11-03T22:14:09". */
  recordedAt: string;
  durationSeconds: number;
  /** What the camera recognised in the clip. Null if it saw something move but does not know what it was. */
  subject: "hedgehog" | "fox" | "badger" | "squirrel" | "mouse" | "blackbird" | "robin" | "cat" | "dog" | "person" | null;
  /** How sure the camera is about `subject`, from 0 to 1. Null if `subject` is null. */
  confidence: number | null;
  temperatureCelsius: number;
  /** True if the user has marked the clip with a star. */
  starred: boolean;
}

declare const tools: {
  /** Lists the wildlife cameras of the user. */
  listCameras(input: {}): Promise<{ cameras: Camera[] }>;

  /**
   * Lists the clips of one camera, oldest first, 100 per page.
   * `from` and `to` are days in the camera's local time, such as "2026-11-03", both inclusive.
   */
  listClips(input: { cameraId: string; from: string; to: string; page?: number }): Promise<{ clips: Clip[]; nextPage: number | null; totalClips: number }>;
};
