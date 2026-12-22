import { ApiError } from '@/lib/api';
import { uploadImage, type PickedImage } from '@/lib/upload';
import { finishWorkout } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { authRequest } from '@/store/auth';
import { useRoutinesStore } from '@/store/routines/store';
import { workoutsChanged } from '@/store/sync';

type PublishInput = {
  title: string;
  caption: string;
  photos: PickedImage[];
  sharedWithGym: boolean;
  finishedAt: number;
};

const uploadedUrls = new WeakMap<PickedImage, string>();

export const saveWorkout = (name: string, finishedAt: number) =>
  sendWorkout({ ...toWorkoutRequest(finishedAt), name, post: null });

export const publishWorkout = async ({
  title,
  caption,
  photos,
  sharedWithGym,
  finishedAt,
}: PublishInput) => {
  const workout = toWorkoutRequest(finishedAt);
  const urls = await Promise.all(photos.map(uploadOnce));
  const images = urls.map((uri) => ({ uri, alt: title }));

  try {
    await sendWorkout({ ...workout, post: { title, caption, images, sharedWithGym } });
  } catch (error) {
    const refused = error instanceof ApiError && error.status === 400;
    if (refused) photos.forEach((photo) => uploadedUrls.delete(photo));
    throw error;
  }
};

async function sendWorkout(body: object) {
  await authRequest('/workouts', { method: 'POST', body });
  finishWorkout();
  workoutsChanged();
}

async function uploadOnce(photo: PickedImage) {
  const url = uploadedUrls.get(photo) ?? (await uploadImage(photo));
  uploadedUrls.set(photo, url);
  return url;
}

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
        routineExerciseId: id,
        exerciseId: catalogId,
        restSeconds,
        sets: (exerciseSets[id] ?? [])
          .filter((set) => set.done)
          .map(({ kg, reps }) => ({ kg, reps })),
      }))
      .filter((exercise) => exercise.sets.length > 0),
  };
}
