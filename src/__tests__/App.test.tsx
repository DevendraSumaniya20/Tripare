import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import App from '../app/App';
import { saveBreeds, saveGroups } from '../data/local/catalogStorage';
import { mapBreed } from '../data/mappers/breedMapper';
import { dogApi } from '../data/remote/dogApi';
import type { Breed } from '../domain/entities/Breed';
import { store } from '../presentation/store';
import { resetAll } from '../presentation/store/filtersSlice';
import { setThemePreference } from '../presentation/store/settingsSlice';

const { act } = ReactTestRenderer;

const image = (id: string) => ({
  id,
  url: `https://img/${id}`,
  thumb: `https://img/${id}/t`,
  medium: `https://img/${id}/m`,
  large: `https://img/${id}/l`,
  attribution: { author: 'Ann', license: 'CC0', source: 'wikimedia_commons' },
});

const akitaResource = {
  id: 'b1',
  attributes: {
    name: 'Akita',
    male_weight: { min: 30, max: 50 },
    images: [image('i1'), image('i2')],
    traits: { good_with_children: 3 },
  },
  relationships: { group: { data: { id: 'g1' } } },
};
const groupsBody = {
  data: [{ id: 'g1', attributes: { name: 'Working Group' } }],
};

function mockApi(online: boolean) {
  jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input: RequestInfo | URL) => {
      if (!online) {
        // 404 fails fast (no retries), standing in for an unreachable server.
        return new Response('{}', { status: 404 });
      }
      const url = input instanceof Request ? input.url : String(input);
      const body = url.includes('groups')
        ? groupsBody
        : url.includes('breeds/b1')
        ? { data: akitaResource }
        : { data: [akitaResource], meta: { pagination: { records: 1 } } };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
}

const allText = (tree: ReactTestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType(Text)
    .map(node => [node.props.children].flat().join(''))
    .join('\n');

const settle = () => act(() => new Promise<void>(r => setTimeout(r, 50)));

async function press(
  tree: ReactTestRenderer.ReactTestRenderer,
  label: string | RegExp,
) {
  const node = tree.root.findAll(
    n =>
      typeof n.props.onPress === 'function' &&
      typeof n.props.accessibilityLabel === 'string' &&
      (typeof label === 'string'
        ? n.props.accessibilityLabel === label
        : label.test(n.props.accessibilityLabel)),
  )[0];
  if (!node) {
    throw new Error(`Nothing pressable labelled ${label}`);
  }
  await act(async () => node.props.onPress());
  await settle();
}

async function renderApp() {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  await settle();
  return tree!;
}

beforeEach(async () => {
  await createAsyncStorage('tripare').clear();
});

afterEach(async () => {
  store.dispatch(dogApi.util.resetApiState());
  store.dispatch(resetAll());
  store.dispatch(setThemePreference('system'));
  // Lets RTK's auto-batch requestAnimationFrame (setTimeout 0 in RN's jest preset) run before teardown.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  jest.restoreAllMocks();
});

test('loads breeds from the API, opens a breed and its gallery', async () => {
  mockApi(true);
  const tree = await renderApp();

  expect(allText(tree)).toContain('Dog breeds');
  expect(allText(tree)).toContain('1 breed');

  await press(tree, /^Akita/);
  expect(allText(tree)).toContain('Overview');
  expect(allText(tree)).toContain('Photos · 2');

  await press(tree, 'Gallery');
  expect(allText(tree)).toContain('2 photos');

  await act(async () => tree.unmount());
});

test('starts offline from saved data and shows the refresh-failed banner', async () => {
  const akita = mapBreed(akitaResource) as Breed;
  await saveBreeds([akita], Date.now() - 2 * 3_600_000);
  await saveGroups([{ id: 'g1', name: 'Working Group', breedIds: ['b1'] }]);
  mockApi(false);

  const tree = await renderApp();
  const text = allText(tree);

  expect(text).toContain('1 breed');
  expect(text).toContain('Last synced 2 hours ago');
  expect(text).toContain("Couldn't update. Showing saved breeds.");

  await act(async () => tree.unmount());
});

test('More tab switches and remembers the theme', async () => {
  mockApi(true);
  const tree = await renderApp();

  await press(tree, 'More');
  expect(allText(tree)).toContain('Appearance');

  await press(tree, 'Dark');
  expect(store.getState().settings.themePreference).toBe('dark');
  expect(
    await createAsyncStorage('tripare').getItem('settings/themePreference'),
  ).toBe('"dark"');

  await act(async () => tree.unmount());
});
