import type { Breed, Range } from '../entities/Breed';

export type SizeBand = 'small' | 'medium' | 'large' | 'giant';

export const SIZE_BAND_LABELS: Record<SizeBand, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
};

const midpoint = (r: Range) => (r.min + r.max) / 2;

/**
 * Buckets by average adult weight (kg) across male and female ranges:
 * small < 10, medium < 25, large < 45, giant >= 45. null if no weight data.
 */
export function sizeBandOf(breed: Breed): SizeBand | null {
  const weights = [breed.maleWeightKg, breed.femaleWeightKg].filter(
    (r): r is Range => r !== null,
  );
  if (weights.length === 0) {
    return null;
  }
  const avg = weights.reduce((sum, r) => sum + midpoint(r), 0) / weights.length;
  if (avg < 10) {
    return 'small';
  }
  if (avg < 25) {
    return 'medium';
  }
  return avg < 45 ? 'large' : 'giant';
}
