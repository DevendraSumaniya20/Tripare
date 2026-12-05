import { prefetchAll } from '../core/utils/prefetch';

test('loads every url with bounded concurrency and survives failures', async () => {
  let inFlight = 0;
  let peak = 0;
  const load = async (url: string) => {
    inFlight++;
    peak = Math.max(peak, inFlight);
    await new Promise<void>(r => setTimeout(r, 1));
    inFlight--;
    if (url === 'bad') {
      throw new Error('404');
    }
  };

  const ok = await prefetchAll(['a', 'b', 'bad', 'c', 'd', 'e'], load, 2);

  expect(ok).toBe(5);
  expect(peak).toBe(2);
});

test('stops starting new loads once cancelled', async () => {
  const seen: string[] = [];
  let cancelled = false;
  await prefetchAll(
    ['a', 'b', 'c'],
    async url => {
      seen.push(url);
      cancelled = true;
    },
    1,
    () => cancelled,
  );
  expect(seen).toEqual(['a']);
});
