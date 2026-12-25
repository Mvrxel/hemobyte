interface Album {
  id: string;
  title: string;
  itemCount: number;
  shared: boolean;
  /** Names of the people who can see the album, without you. */
  sharedWith: string[];
}

interface MediaItem {
  id: string;
  filename: string;
  kind: "photo" | "video" | "screenshot";
  /** Local time at the place where it was taken, without an offset, for example "2026-07-18T09:12:00". */
  takenAt: string;
  /** null if the camera did not record a location. */
  place: string | null;
  width: number;
  height: number;
  favorite: boolean;
}

interface AlbumItem {
  mediaId: string;
  addedBy: string;
}

declare const tools: {
  /** Lists all albums that you own or that are shared with you. */
  listAlbums(input: {}): Promise<{ albums: Album[] }>;

  /** Lists what is in an album, 100 per page. Leave out `pageToken` for the first page. An album can also hold items from other people's libraries. */
  listAlbumItems(input: { albumId: string; pageToken?: string }): Promise<{ items: AlbumItem[]; nextPageToken: string | null }>;

  /** Searches your own library, newest first, 50 per page. `takenFrom` and `takenTo` are dates (YYYY-MM-DD), both inclusive, compared with the local date of `takenAt`. */
  searchLibrary(input: { takenFrom?: string; takenTo?: string; pageToken?: string }): Promise<{ items: MediaItem[]; nextPageToken: string | null }>;

  /**
   * Adds items from your library to an album, at most 25 per call. Items that are already in the album are left as they are and are counted in `alreadyInAlbum`.
   * The service is sometimes busy and then throws "Service temporarily unavailable". Nothing was added in that case, and the same call can be made again.
   */
  addToAlbum(input: { albumId: string; mediaIds: string[] }): Promise<{ added: number; alreadyInAlbum: number }>;
};
