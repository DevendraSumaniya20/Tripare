import { layoutMasonry } from '../presentation/components/MasonryGallery';
import type { BreedImage } from '../domain/entities/Breed';

const img = (id: string): BreedImage => ({
  id,
  thumb: 't',
  medium: 'm',
  large: 'l',
  original: null,
  attribution: {
    author: null,
    license: null,
    licenseUrl: null,
    source: null,
    sourceUrl: null,
  },
});

test('places every photo once, in a column, keeping columns balanced', () => {
  const images = Array.from({ length: 9 }, (_, i) => img(`i${i}`));
  const columns = layoutMasonry(images, 100, 8);

  expect(columns).toHaveLength(2);
  const placed = columns
    .flat()
    .map(t => t.index)
    .sort((a, b) => a - b);
  expect(placed).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);

  const heightOf = (col: { height: number }[]) =>
    col.reduce((sum, t) => sum + t.height + 8, 0);
  const [left, right] = columns.map(heightOf);
  // Greedy placement keeps the gap under one tile height.
  expect(Math.abs(left - right)).toBeLessThanOrEqual(
    Math.max(...columns.flat().map(t => t.height)),
  );
});

test('tiles stagger: heights differ between neighbours', () => {
  const [left, right] = layoutMasonry([img('a'), img('b')], 100, 8);
  expect(left[0].height).not.toBe(right[0].height);
});

test('hero carousel advances and wraps to the first photo', () => {
  const { nextSlide } = jest.requireActual<
    typeof import('../presentation/components/HeroCarousel')
  >('../presentation/components/HeroCarousel');
  expect(nextSlide(0, 3)).toBe(1);
  expect(nextSlide(2, 3)).toBe(0);
  expect(nextSlide(0, 0)).toBe(0);
});
