import type { SyncMetadataRepository } from '../../domain/repositories/SyncMetadataRepository';
import { readJson, StorageKeys, writeJson } from '../local/keyValueStorage';

const isTimestamp = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

export class AsyncStorageSyncMetadataRepository
  implements SyncMetadataRepository
{
  getLastSyncedAt(): Promise<number | null> {
    return readJson(StorageKeys.lastSyncedAt, isTimestamp);
  }

  setLastSyncedAt(timestamp: number): Promise<void> {
    return writeJson(StorageKeys.lastSyncedAt, timestamp);
  }
}
