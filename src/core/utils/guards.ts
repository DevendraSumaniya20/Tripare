// Narrowing helpers for untrusted JSON. Each returns a safe fallback instead of throwing.

export type JsonObject = Record<string, unknown>;

export const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Non-blank string, else null. */
export const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

/** Finite number, else null. */
export const asNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

/** Non-blank strings only; anything else is dropped. */
export const asStringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.flatMap(item => {
        const s = asString(item);
        return s === null ? [] : [s];
      })
    : [];

export const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

export const asObject = (value: unknown): JsonObject =>
  isObject(value) ? value : {};
