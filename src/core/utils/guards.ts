export type JsonObject = Record<string, unknown>;

export const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

export const asNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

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
