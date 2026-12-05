/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../app/App';
import { dogApi } from '../data/remote/dogApi';
import { store } from '../presentation/store';

const breedsBody = {
  data: [
    {
      id: 'b1',
      attributes: { name: 'Akita', male_weight: { min: 30, max: 50 } },
      relationships: { group: { data: { id: 'g1' } } },
    },
  ],
  meta: { pagination: { records: 1 } },
};
const groupsBody = {
  data: [{ id: 'g1', attributes: { name: 'Working Group' } }],
};

beforeEach(() => {
  jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input);
      const body = url.includes('groups') ? groupsBody : breedsBody;
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
});

afterEach(async () => {
  store.dispatch(dogApi.util.resetApiState());
  // Lets RTK's auto-batch requestAnimationFrame (setTimeout 0 in RN's jest preset) run before teardown.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  jest.restoreAllMocks();
});

test('renders the breed list from the API', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  // Flush the fetch promises and the resulting store updates.
  await ReactTestRenderer.act(() => new Promise<void>(r => setTimeout(r, 50)));

  const text = tree!.root
    .findAllByType(Text)
    .map(node => [node.props.children].flat().join(''))
    .join('\n');
  expect(text).toContain('Find your breed');
  expect(text).toContain('Working');
  expect(text).toContain('1 breed');

  await ReactTestRenderer.act(async () => tree!.unmount());
});
