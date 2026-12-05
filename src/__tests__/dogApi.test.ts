import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { loadBreeds, loadGroups } from '../data/local/catalogStorage';
import { breedSelectors, dogApi } from '../data/remote/dogApi';
import { makeStore } from '../presentation/store';

type MockResponse = { status: number; body: unknown };

const breed = (id: string, name: string) => ({
  id,
  type: 'breed',
  attributes: { name },
  relationships: { group: { data: { id: 'g1', type: 'group' } } },
});

const page = (resources: unknown[], records: number) => ({
  data: resources,
  meta: { pagination: { records } },
});

const pageNumber = (url: string) =>
  Number(/page\[number\]=(\d+)/.exec(decodeURIComponent(url))?.[1]);

function mockFetch(handler: (url: string) => MockResponse) {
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

beforeEach(() => createAsyncStorage('tripare').clear());

const stores: ReturnType<typeof makeStore>[] = [];
const newStore = () => {
  const store = makeStore();
  stores.push(store);
  return store;
};

afterEach(async () => {
  // Clears RTK Query cache-expiry timers so none fire after teardown.
  stores.splice(0).forEach(s => s.dispatch(dogApi.util.resetApiState()));
  // Lets RTK's auto-batch requestAnimationFrame (a setTimeout 0 in RN's jest preset) run before teardown.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  jest.restoreAllMocks();
});

// 100 records at 48/page = 3 pages.
test('merges all pages into one sorted, de-duplicated catalog', async () => {
  const fetchSpy = mockFetch(url => {
    const n = pageNumber(url);
    const byPage: Record<number, unknown[]> = {
      1: [breed('b2', 'Beagle'), breed('b1', 'Akita')],
      2: [breed('b3', 'Collie'), breed('b2', 'Beagle')],
      3: [breed('b4', 'Dalmatian')],
    };
    return { status: 200, body: page(byPage[n] ?? [], 100) };
  });
  const store = newStore();

  const result = await store.dispatch(dogApi.endpoints.getBreeds.initiate());

  expect(fetchSpy).toHaveBeenCalledTimes(3);
  expect(result.data?.failedPages).toEqual([]);
  expect(
    breedSelectors.selectAll(result.data!.breeds).map(b => b.name),
  ).toEqual(['Akita', 'Beagle', 'Collie', 'Dalmatian']);
});

test('returns a partial catalog when a later page fails', async () => {
  mockFetch(url => {
    const n = pageNumber(url);
    if (n === 2) {
      return { status: 404, body: { errors: [] } };
    }
    return { status: 200, body: page([breed(`b${n}`, `Breed ${n}`)], 100) };
  });
  const store = newStore();

  const result = await store.dispatch(dogApi.endpoints.getBreeds.initiate());

  expect(result.data?.failedPages).toEqual([2]);
  expect(result.data?.breeds.ids).toEqual(['b1', 'b3']);
});

test('fails the query when page 1 fails', async () => {
  mockFetch(() => ({ status: 404, body: {} }));
  const store = newStore();

  const result = await store.dispatch(dogApi.endpoints.getBreeds.initiate());

  expect(result.data).toBeUndefined();
  expect(result.error).toMatchObject({ status: 404 });
});

test('getBreedById patches the cached catalog', async () => {
  mockFetch(url =>
    url.includes('breeds/b1')
      ? { status: 200, body: { data: breed('b1', 'Akita Inu') } }
      : { status: 200, body: page([breed('b1', 'Akita')], 1) },
  );
  const store = newStore();
  await store.dispatch(dogApi.endpoints.getBreeds.initiate());

  await store.dispatch(dogApi.endpoints.getBreedById.initiate('b1'));

  const cached = dogApi.endpoints.getBreeds.select()(store.getState()).data;
  expect(cached?.breeds.entities.b1?.name).toBe('Akita Inu');
});

// Lets the fire-and-forget storage write settle.
const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

test('persists a successful sync for offline use', async () => {
  mockFetch(url =>
    url.includes('groups')
      ? {
          status: 200,
          body: { data: [{ id: 'g1', attributes: { name: 'Working Group' } }] },
        }
      : { status: 200, body: page([breed('b1', 'Akita')], 1) },
  );
  const store = newStore();

  await store.dispatch(dogApi.endpoints.getBreeds.initiate());
  await store.dispatch(dogApi.endpoints.getGroups.initiate());
  await flush();

  expect((await loadBreeds())?.breeds.map(b => b.name)).toEqual(['Akita']);
  expect((await loadGroups())?.groups.map(g => g.name)).toEqual([
    'Working Group',
  ]);
});

test('a partial sync keeps previously saved breeds from the failed pages', async () => {
  let failPage2 = false;
  mockFetch(url => {
    const n = pageNumber(url);
    if (failPage2 && n === 2) {
      return { status: 404, body: {} };
    }
    const name = failPage2 ? `Fresh ${n}` : `Old ${n}`;
    return { status: 200, body: page([breed(`b${n}`, name)], 100) };
  });

  await newStore().dispatch(dogApi.endpoints.getBreeds.initiate());
  await flush();
  failPage2 = true;
  const result = await newStore().dispatch(
    dogApi.endpoints.getBreeds.initiate(),
  );

  const names = breedSelectors.selectAll(result.data!.breeds).map(b => b.name);
  expect(names).toEqual(['Fresh 1', 'Fresh 3', 'Old 2']);
  expect(result.data?.failedPages).toEqual([2]);
});
