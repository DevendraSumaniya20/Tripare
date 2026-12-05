export type MockResponse = { status: number; body: unknown };

/** Replaces global fetch with a JSON responder keyed on the request URL. */
export function mockFetch(handler: (url: string) => MockResponse) {
  return jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input);
      const { status, body } = handler(url);
      return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    });
}
