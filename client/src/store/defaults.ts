import type { BaseSet, CatalogRef, Exercise } from '@/store/types';

const DEFAULT_REST_SECONDS = 90;

let counter = 0;

export const newId = () => `${Date.now()}-${counter++}`;

export const exerciseFromCatalog = ({ id, name, imgURL }: CatalogRef): Exercise => ({
  id: newId(),
  catalogId: id,
  name,
  imgURL,
  restSeconds: DEFAULT_REST_SECONDS,
});

export const blankSet = (): BaseSet => ({
  id: newId(),
  previous: null,
  kg: 0,
  reps: 0,
});
