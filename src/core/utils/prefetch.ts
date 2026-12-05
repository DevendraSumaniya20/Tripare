export async function prefetchAll(
  urls: readonly string[],
  load: (url: string) => Promise<unknown>,
  concurrency: number,
  isCancelled: () => boolean = () => false,
): Promise<number> {
  let next = 0;
  let succeeded = 0;
  const worker = async () => {
    while (next < urls.length && !isCancelled()) {
      const url = urls[next++];
      try {
        await load(url);
        succeeded++;
      } catch {
        // Best effort: the image just loads on demand later.
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(concurrency, urls.length) }, worker),
  );
  return succeeded;
}
