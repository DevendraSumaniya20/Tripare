import type { Group } from '../../domain/entities/Group';
import { asArray, asObject, asString } from '../../core/utils/guards';

export function mapGroup(resource: unknown): Group | null {
  const o = asObject(resource);
  const id = asString(o.id);
  const name = asString(asObject(o.attributes).name);
  if (id === null || name === null) {
    return null;
  }
  const breedRefs = asArray(asObject(asObject(o.relationships).breeds).data);
  return {
    id,
    name,
    breedIds: breedRefs.flatMap(ref => {
      const breedId = asString(asObject(ref).id);
      return breedId === null ? [] : [breedId];
    }),
  };
}

/** Parses the groups list. Returns null if the payload has no `data` array. */
export function mapGroupList(payload: unknown): Group[] | null {
  const data = asObject(payload).data;
  if (!Array.isArray(data)) {
    return null;
  }
  return data.flatMap(item => {
    const group = mapGroup(item);
    return group === null ? [] : [group];
  });
}
