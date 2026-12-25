interface Channel {
  id: string;
  /** Without the leading #. */
  name: string;
  topic: string | null;
  labels: string[];
  memberCount: number;
  /** True if people from another organisation are in the channel too. */
  isShared: boolean;
  isArchived: boolean;
  createdAt: string;
  /** Time of the latest message in UTC. The creation of a channel counts as its first message, so this is never missing. */
  lastMessageAt: string;
}

declare const tools: {
  /**
   * Lists the channels of the workspace by name, 25 per call. Pass `nextCursor` as `cursor` to get the next ones.
   * Archived channels are left out unless `includeArchived` is true.
   */
  listChannels(input: { namePrefix?: string; includeArchived?: boolean; cursor?: string }): Promise<{ channels: Channel[]; nextCursor: string | null }>;

  /**
   * Posts a message in a channel in the name of the workspace admins.
   * Fails with "service_unavailable" now and then; nothing was posted in that case and the same call can be repeated.
   * Fails with "channel_is_archived" if the channel is archived already.
   */
  postMessage(input: { channelId: string; text: string }): Promise<{ messageId: string; postedAt: string }>;

  /**
   * Archives a channel. Its messages stay readable, but nobody can write there any more.
   * Fails with "service_unavailable" now and then; nothing was changed in that case and the same call can be repeated.
   * Fails with "not_allowed" if a shared channel belongs to the other organisation; only they can archive it.
   */
  archiveChannel(input: { channelId: string }): Promise<{ channelId: string; isArchived: true }>;
};
