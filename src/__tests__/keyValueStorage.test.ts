import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { AsyncStorageSyncMetadataRepository } from '../data/repositories/AsyncStorageSyncMetadataRepository';
import { StorageKeys } from '../data/local/keyValueStorage';

const raw = createAsyncStorage('tripare');
const repo = new AsyncStorageSyncMetadataRepository();

beforeEach(() => raw.clear());

test('returns null when never synced', async () => {
  expect(await repo.getLastSyncedAt()).toBeNull();
});

test('round-trips the last synced timestamp', async () => {
  await repo.setLastSyncedAt(1_733_400_000_000);
  expect(await repo.getLastSyncedAt()).toBe(1_733_400_000_000);
});

test('treats corrupt or wrongly typed values as missing', async () => {
  await raw.setItem(StorageKeys.lastSyncedAt, '{not json');
  expect(await repo.getLastSyncedAt()).toBeNull();

  await raw.setItem(StorageKeys.lastSyncedAt, '"yesterday"');
  expect(await repo.getLastSyncedAt()).toBeNull();
});
