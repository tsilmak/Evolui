export type SetValues = { kg: number; reps: number };

export type BaseSet = SetValues & { id: string; previous: SetValues | null };

export type Exercise = {
  id: string;
  catalogId: string;
  name: string;
  imgURL: string;
  restSeconds: number;
};

export type CatalogRef = { id: string; name: string; imgURL: string };

export type ExerciseInput = Exercise & { sets: BaseSet[] };

export type Routine = { id: string; name: string; exercises: ExerciseInput[] };
