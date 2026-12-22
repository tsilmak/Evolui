import { useAuthStore } from '@/store/auth';
import { loadExercises } from '@/store/exercises';
import { loadFeed, refreshMyWorkouts, resetPosts } from '@/store/posts';
import { loadRoutines, resetRoutines } from '@/store/routines/store';
import { resetFollows } from '@/store/users';

useAuthStore.subscribe(({ status }, prev) => {
  if (status === prev.status) return;

  if (status === 'signedOut') {
    resetRoutines();
    resetPosts();
    resetFollows();
  }

  if (status === 'signedIn') {
    loadExercises();
    loadRoutines();
    loadFeed();
  }
});

export const workoutsChanged = (deletedWorkoutId?: string) => {
  loadRoutines();
  refreshMyWorkouts(deletedWorkoutId);
};
