export interface SyncMetadataRepository {
  /** Epoch ms of the last successful sync, or null if never synced. */
  getLastSyncedAt(): Promise<number | null>;
  setLastSyncedAt(timestamp: number): Promise<void>;
}
