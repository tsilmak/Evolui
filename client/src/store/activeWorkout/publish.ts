import { uploadImage, type PickedImage } from '@/lib/upload';
import { finishWorkout } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { authRequest } from '@/store/auth';
import { useRoutinesStore } from '@/store/routines/store';
import { workoutsChanged } from '@/store/sync';

type PublishInput = {
  title: string;
  photos: PickedImage[];
  sharedWithGym: boolean;
  finishedAt: number;
};

export const publishWorkout = async ({
  title,
  photos,
  sharedWithGym,
  finishedAt,
}: PublishInput) => {
  const workout = toWorkoutRequest(finishedAt);
  const urls = await Promise.all(photos.map(uploadImage));
  const images = urls.map((uri) => ({ uri, alt: title }));

  await authRequest('/workouts', {
    method: 'POST',
    body: { ...workout, post: { title, images, sharedWithGym } },
  });
  finishWorkout();
  workoutsChanged();
};

function toWorkoutRequest(finishedAt: number) {
  const { workoutId, workoutName, startedAt, exercises, exerciseSets } =
    useActiveWorkoutStore.getState();
  const isRoutine = useRoutinesStore.getState().routines.some((r) => r.id === workoutId);

  return {
    routineId: isRoutine ? workoutId : null,
    name: workoutName ?? 'Treino',
    startedAt: new Date(startedAt ?? finishedAt).toISOString(),
    finishedAt: new Date(finishedAt).toISOString(),
    exercises: exercises
      .map(({ id, catalogId, restSeconds }) => ({
        exerciseId: catalogId,
        restSeconds,
        sets: (exerciseSets[id] ?? [])
          .filter((set) => set.done)
          .map(({ kg, reps }) => ({ kg, reps })),
      }))
      .filter((exercise) => exercise.sets.length > 0),
  };
}
