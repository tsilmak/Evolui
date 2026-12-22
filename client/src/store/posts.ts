import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { useRequest } from '@/hooks/use-request';
import { errorMessage, mediaUrl } from '@/lib/api';
import { uploadImage, type PickedImage } from '@/lib/upload';
import { authRequest, fetchPage, refreshUser, useAuthStore, type User } from '@/store/auth';
import type { WeekSummary } from '@/store/history';
import { answerFollowRequest, fetchFollowRequests, type UserProfile } from '@/store/users';

export const HOME_FEEDS = ['Amigos', 'Ginásio'] as const;

type HomeFeed = (typeof HOME_FEEDS)[number];

const FEED_PARAM: Record<HomeFeed, string> = { Amigos: 'amigos', Ginásio: 'ginasio' };
const PAGE_SIZE = 10;
const PROFILE_PAGE_SIZE = 12;
const ACTIVITY_WEEKS = 12;

export type PostAuthor = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type WorkoutSummary = {
  id: string;
  name: string;
  durationSeconds: number;
  volume: number;
  sets: number;
  exercises: { catalogId: string; name: string; imgURL: string; sets: number }[];
};

export type Post = {
  id: string;
  author: PostAuthor;
  title: string;
  caption: string | null;
  sharedWithGym: boolean;
  createdAt: string;
  images: { uri: string; alt: string }[];
  workout: WorkoutSummary | null;
  liked: boolean;
  likeCount: number;
  commentCount: number;
  following: boolean;
};

export type PostComment = { id: string; author: PostAuthor; text: string; createdAt: string };

export type UserStats = { workouts: number; followers: number; following: number };

export type Profile = { user: UserProfile; stats: UserStats; postIds: string[]; hasMore: boolean };

type Status = 'loading' | 'ready' | 'error';

type PostsState = {
  activeFeed: HomeFeed;
  feed: Post[];
  feedStatus: Status;
  feedHasMore: boolean;
  cached: Post[];
  profiles: Record<string, Profile>;
  following: Record<string, boolean>;
  requested: Record<string, boolean>;
  weeks: WeekSummary[] | null;
};

const initialState: PostsState = {
  activeFeed: 'Amigos',
  feed: [],
  feedStatus: 'loading',
  feedHasMore: false,
  cached: [],
  profiles: {},
  following: {},
  requested: {},
  weeks: null,
};

const usePostsStore = create<PostsState>(() => initialState);

const { setState, getState } = usePostsStore;

let feedPage = 0;
let loadingMore = false;

export function useFeed() {
  const posts = usePostsStore((s) => s.feed);
  const activeFeed = usePostsStore((s) => s.activeFeed);
  const status = usePostsStore((s) => s.feedStatus);
  const hasMore = usePostsStore((s) => s.feedHasMore);

  return { posts, activeFeed, status, hasMore, reload: loadFeed, loadMore: loadMoreFeed };
}

export function usePost(postId: string) {
  const post = usePostsStore((s) => findPost(s, postId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const alreadyLoaded = findPost(getState(), postId) !== undefined;
    if (!alreadyLoaded) loadPost(postId).catch((e) => setError(errorMessage(e)));
  }, [postId]);

  return { post, error };
}

export const usePostByWorkout = (workoutId: string) =>
  usePostsStore((s) => findPostByWorkout(s, workoutId));

export function useProfile(userId: string | undefined) {
  const profile = usePostsStore((s) => (userId ? s.profiles[userId] : undefined));
  const postIds = profile?.postIds ?? [];
  const posts = usePostsStore(
    useShallow((s) => postIds.map((id) => findPost(s, id)).filter((post) => post !== undefined))
  );
  const { error, reload } = useRequest(userId, loadProfile);
  const loadMore = () => (userId ? loadMoreProfilePosts(userId) : Promise.resolve());

  return { profile, posts, error, reload, loadMore };
}

export function useMyProfile() {
  const user = useAuthStore((s) => s.user);
  const profile = useProfile(user?.id);
  const weeks = usePostsStore((s) => s.weeks);
  const requests = useRequest(user?.privateAccount ? user.id : undefined, fetchFollowRequests);

  useEffect(() => {
    refreshUser().catch(console.warn);
    loadWeeks().catch(console.warn);
  }, []);

  const reload = () =>
    Promise.allSettled([refreshUser(), loadWeeks(), profile.reload(), requests.reload()]);

  const answerRequest = async (requesterId: string, accept: boolean) => {
    await answerFollowRequest(requesterId, accept);
    requests.setData((current) => current?.filter((r) => r.id !== requesterId) ?? null);
    profile.reload();
  };

  const followRequests = user?.privateAccount ? (requests.data ?? []) : [];

  return { ...profile, weeks, followRequests, answerRequest, reload };
}

export const useFollowing = (userId: string, initial: boolean) =>
  usePostsStore((s) => s.following[userId] ?? initial);

export const useRequested = (userId: string, initial: boolean) =>
  usePostsStore((s) => s.requested[userId] ?? initial);

const loadFeed = async () => {
  const feed = getState().activeFeed;
  setState({ feedStatus: 'loading' });
  try {
    const { items, hasMore } = await fetchFeed(feed, 0);
    if (getState().activeFeed !== feed) return;
    feedPage = 0;
    setState({ feed: items, feedStatus: 'ready', feedHasMore: hasMore });
  } catch (error) {
    if (getState().activeFeed === feed) setState({ feedStatus: 'error' });
    throw error;
  }
};

const loadMoreFeed = async () => {
  const { activeFeed, feedHasMore, feedStatus } = getState();
  if (!feedHasMore || feedStatus === 'loading' || loadingMore) return;

  loadingMore = true;
  try {
    const { items, hasMore } = await fetchFeed(activeFeed, feedPage + 1);
    if (getState().activeFeed !== activeFeed) return;
    feedPage += 1;
    setState(({ feed }) => ({
      feed: [...feed, ...items.filter((p) => !feed.some((f) => f.id === p.id))],
      feedHasMore: hasMore,
    }));
  } finally {
    loadingMore = false;
  }
};

export const setActiveFeed = (activeFeed: HomeFeed) => {
  setState({ activeFeed, feed: [] });
  loadFeed().catch(console.warn);
};

const loadProfile = async (userId: string) => {
  const [user, stats, { items: posts, hasMore }] = await Promise.all([
    authRequest<UserProfile>(`/users/${userId}`),
    authRequest<UserStats>(`/users/${userId}/stats`),
    fetchAuthorPosts(userId, 0),
  ]);
  const profile: Profile = { user, stats, postIds: posts.map((p) => p.id), hasMore };

  cachePosts(posts);
  setState(({ profiles }) => ({ profiles: { ...profiles, [userId]: profile } }));
};

const loadMoreProfilePosts = async (userId: string) => {
  const loaded = getState().profiles[userId]?.postIds.length ?? 0;
  const nextPage = Math.ceil(loaded / PROFILE_PAGE_SIZE);
  const { items: posts, hasMore } = await fetchAuthorPosts(userId, nextPage);

  cachePosts(posts);
  setState(({ profiles }) => {
    const profile = profiles[userId];
    if (!profile) return {};

    const newIds = posts.map((p) => p.id).filter((id) => !profile.postIds.includes(id));
    const postIds = [...profile.postIds, ...newIds];
    return { profiles: { ...profiles, [userId]: { ...profile, postIds, hasMore } } };
  });
};

const loadWeeks = async () => {
  const weeks = await authRequest<WeekSummary[]>(`/workouts/weekly?weeks=${ACTIVITY_WEEKS}`);
  setState({ weeks });
};

const loadPost = async (postId: string) => {
  const post = await authRequest<Post>(`/posts/${postId}`);
  cachePosts(withMediaUrls([post]));
};

export const resetPosts = () => {
  feedPage = 0;
  setState(initialState);
};

export const reloadFeed = () => loadFeed().catch(console.warn);

export const refreshMyWorkouts = (deletedWorkoutId?: string) => {
  if (deletedWorkoutId) {
    updatePosts((post) =>
      post.workout?.id === deletedWorkoutId ? { ...post, workout: null } : post
    );
  }
  const myId = useAuthStore.getState().user?.id;
  loadFeed().catch(console.warn);
  loadWeeks().catch(console.warn);
  if (myId) loadProfile(myId).catch(console.warn);
};

export const toggleLike = async (postId: string) => {
  const liked = !findPost(getState(), postId)?.liked;
  setLiked(postId, liked);
  try {
    await authRequest(`/posts/${postId}/like`, { method: liked ? 'POST' : 'DELETE' });
  } catch (error) {
    setLiked(postId, !liked);
    throw error;
  }
};

export const setFollowing = async (userId: string, following: boolean) => {
  applyFollowing(userId, following);
  try {
    await authRequest(`/users/${userId}/follow`, { method: following ? 'POST' : 'DELETE' });
  } catch (error) {
    applyFollowing(userId, !following);
    throw error;
  }
};

export const setRequested = async (userId: string, requested: boolean) => {
  applyRequested(userId, requested);
  try {
    await authRequest(`/users/${userId}/follow`, { method: requested ? 'POST' : 'DELETE' });
  } catch (error) {
    applyRequested(userId, !requested);
    throw error;
  }
};

export const deletePost = async (postId: string) => {
  await authRequest(`/posts/${postId}`, { method: 'DELETE' });
  setState(({ feed, cached }) => ({
    feed: feed.filter((p) => p.id !== postId),
    cached: cached.filter((p) => p.id !== postId),
  }));
};

export const fetchComments = (postId: string) =>
  authRequest<PostComment[]>(`/posts/${postId}/comments`);

export const addComment = async (postId: string, text: string) => {
  const comment = await authRequest<PostComment>(`/posts/${postId}/comments`, {
    method: 'POST',
    body: { text },
  });
  changeCommentCount(postId, 1);
  return comment;
};

export const deleteComment = async (postId: string, commentId: string) => {
  await authRequest(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' });
  changeCommentCount(postId, -1);
};

export type AvatarChoice = PickedImage | string | null;

export const saveProfile = async (
  displayName: string,
  avatar: AvatarChoice,
  privateAccount: boolean
) => {
  const avatarUrl = avatar && typeof avatar !== 'string' ? await uploadImage(avatar) : avatar;
  const user = await authRequest<User>('/users/me', {
    method: 'PUT',
    body: { displayName, avatarUrl, privateAccount },
  });
  useAuthStore.setState({ user });
  updatePosts((post) =>
    post.author.id === user.id
      ? {
          ...post,
          author: { ...post.author, displayName: user.displayName, avatarUrl: user.avatarUrl },
        }
      : post
  );
};

function findPost(state: PostsState, postId: string) {
  return state.feed.find((p) => p.id === postId) ?? state.cached.find((p) => p.id === postId);
}

function findPostByWorkout(state: PostsState, workoutId: string) {
  return (
    state.feed.find((p) => p.workout?.id === workoutId) ??
    state.cached.find((p) => p.workout?.id === workoutId)
  );
}

async function fetchFeed(feed: HomeFeed, page: number) {
  const result = await fetchPage<Post>(`/posts?feed=${FEED_PARAM[feed]}`, page, PAGE_SIZE);
  return { ...result, items: withMediaUrls(result.items) };
}

async function fetchAuthorPosts(userId: string, page: number) {
  const result = await fetchPage<Post>(`/users/${userId}/posts`, page, PROFILE_PAGE_SIZE);
  return { ...result, items: withMediaUrls(result.items) };
}

function withMediaUrls(posts: Post[]) {
  return posts.map((post) => ({
    ...post,
    images: post.images.map((image) => ({ ...image, uri: mediaUrl(image.uri) })),
  }));
}

function cachePosts(posts: Post[]) {
  setState(({ cached }) => ({
    cached: [...cached.filter((p) => !posts.some((n) => n.id === p.id)), ...posts],
  }));
}

function updatePosts(update: (post: Post) => Post) {
  setState(({ feed, cached }) => ({ feed: feed.map(update), cached: cached.map(update) }));
}

function applyFollowing(userId: string, following: boolean) {
  const change = following ? 1 : -1;
  const myId = useAuthStore.getState().user?.id;

  setState((s) => {
    const profiles = { ...s.profiles };

    const theirs = profiles[userId];
    if (theirs) {
      const stats = { ...theirs.stats, followers: theirs.stats.followers + change };
      profiles[userId] = { ...theirs, stats };
    }

    const mine = myId ? profiles[myId] : undefined;
    if (myId && mine) {
      const stats = { ...mine.stats, following: mine.stats.following + change };
      profiles[myId] = { ...mine, stats };
    }

    return { profiles, following: { ...s.following, [userId]: following } };
  });
}

function applyRequested(userId: string, requested: boolean) {
  setState((s) => ({ requested: { ...s.requested, [userId]: requested } }));
}

function setLiked(postId: string, liked: boolean) {
  updatePosts((post) =>
    post.id === postId && post.liked !== liked
      ? { ...post, liked, likeCount: post.likeCount + (liked ? 1 : -1) }
      : post
  );
}

function changeCommentCount(postId: string, delta: number) {
  updatePosts((post) =>
    post.id === postId ? { ...post, commentCount: post.commentCount + delta } : post
  );
}
