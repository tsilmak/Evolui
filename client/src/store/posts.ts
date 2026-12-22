import { useEffect } from 'react';
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { useRequest } from '@/hooks/use-request';
import { mediaUrl } from '@/lib/api';
import { uploadImage, type PickedImage } from '@/lib/upload';
import { authRequest, fetchPage, refreshUser, useAuthStore, type User } from '@/store/auth';
import type { WeekSummary } from '@/store/history';
import {
  answerFollowRequest,
  fetchFollowRequests,
  rememberFollows,
  type UserProfile,
} from '@/store/users';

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
  posts: Record<string, Post>;
  activeFeed: HomeFeed;
  feedIds: string[];
  feedStatus: Status;
  feedHasMore: boolean;
  profiles: Record<string, Profile>;
  weeks: WeekSummary[] | null;
};

const initialState: PostsState = {
  posts: {},
  activeFeed: 'Amigos',
  feedIds: [],
  feedStatus: 'loading',
  feedHasMore: false,
  profiles: {},
  weeks: null,
};

const usePostsStore = create<PostsState>(() => initialState);

const { setState, getState } = usePostsStore;

let feedPage = 0;
let loadingMore = false;

export function useFeed() {
  const feedIds = usePostsStore((s) => s.feedIds);
  const posts = usePosts(feedIds);
  const activeFeed = usePostsStore((s) => s.activeFeed);
  const status = usePostsStore((s) => s.feedStatus);
  const hasMore = usePostsStore((s) => s.feedHasMore);

  return { posts, activeFeed, status, hasMore, reload: loadFeed, loadMore: loadMoreFeed };
}

export function usePost(postId: string) {
  const post = useLoadedPost(postId);
  const { error, reload } = useRequest(postId, ensurePost);

  return { post, error, reload };
}

export const useLoadedPost = (postId: string | null | undefined) =>
  usePostsStore((s) => (postId ? s.posts[postId] : undefined));

const usePosts = (ids: string[]) =>
  usePostsStore(
    useShallow((s) => ids.map((id) => s.posts[id]).filter((post) => post !== undefined))
  );

export function useProfile(userId: string | undefined) {
  const profile = usePostsStore((s) => (userId ? s.profiles[userId] : undefined));
  const posts = usePosts(profile?.postIds ?? []);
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

export const authorOf = ({ author, following }: Post) => ({
  ...author,
  following,
  requested: false,
});

export const loadFeed = async () => {
  const feed = getState().activeFeed;
  setState({ feedStatus: 'loading' });
  try {
    const { ids, hasMore } = await fetchFeed(feed, 0);
    if (getState().activeFeed !== feed) return;
    feedPage = 0;
    setState({ feedIds: ids, feedStatus: 'ready', feedHasMore: hasMore });
  } catch {
    if (getState().activeFeed === feed) setState({ feedStatus: 'error' });
  }
};

const loadMoreFeed = async () => {
  const { activeFeed, feedHasMore, feedStatus } = getState();
  if (!feedHasMore || feedStatus === 'loading' || loadingMore) return;

  loadingMore = true;
  try {
    const { ids, hasMore } = await fetchFeed(activeFeed, feedPage + 1);
    if (getState().activeFeed !== activeFeed) return;
    feedPage += 1;
    setState(({ feedIds }) => ({ feedIds: mergeIds(feedIds, ids), feedHasMore: hasMore }));
  } finally {
    loadingMore = false;
  }
};

export const setActiveFeed = (activeFeed: HomeFeed) => {
  setState({ activeFeed, feedIds: [] });
  loadFeed();
};

const loadProfile = async (userId: string) => {
  const [user, stats, { ids: postIds, hasMore }] = await Promise.all([
    authRequest<UserProfile>(`/users/${userId}`),
    authRequest<UserStats>(`/users/${userId}/stats`),
    fetchAuthorPosts(userId, 0),
  ]);

  rememberFollows([user]);
  setState(({ profiles }) => ({
    profiles: { ...profiles, [userId]: { user, stats, postIds, hasMore } },
  }));
};

const loadMoreProfilePosts = async (userId: string) => {
  const loaded = getState().profiles[userId]?.postIds.length ?? 0;
  const nextPage = Math.ceil(loaded / PROFILE_PAGE_SIZE);
  const { ids, hasMore } = await fetchAuthorPosts(userId, nextPage);

  setState(({ profiles }) => {
    const profile = profiles[userId];
    if (!profile) return {};

    const postIds = mergeIds(profile.postIds, ids);
    return { profiles: { ...profiles, [userId]: { ...profile, postIds, hasMore } } };
  });
};

const loadWeeks = async () => {
  const weeks = await authRequest<WeekSummary[]>(`/workouts/weekly?weeks=${ACTIVITY_WEEKS}`);
  setState({ weeks });
};

export const ensurePost = async (postId: string) => {
  if (getState().posts[postId]) return;
  savePosts([await authRequest<Post>(`/posts/${postId}`)]);
};

export const resetPosts = () => {
  feedPage = 0;
  setState(initialState);
};

export const refreshMyWorkouts = (deletedWorkoutId?: string) => {
  if (deletedWorkoutId) {
    updatePosts((post) =>
      post.workout?.id === deletedWorkoutId ? { ...post, workout: null } : post
    );
  }
  const myId = useAuthStore.getState().user?.id;
  loadFeed();
  loadWeeks().catch(console.warn);
  if (myId) loadProfile(myId).catch(console.warn);
};

export const toggleLike = async (postId: string) => {
  const liked = !getState().posts[postId]?.liked;
  setLiked(postId, liked);
  try {
    await authRequest(`/posts/${postId}/like`, { method: liked ? 'POST' : 'DELETE' });
  } catch (error) {
    setLiked(postId, !liked);
    throw error;
  }
};

export const setFollowing = async (userId: string, follow: boolean) => {
  const method = follow ? 'POST' : 'DELETE';
  const user = await authRequest<UserProfile>(`/users/${userId}/follow`, { method });
  rememberFollows([user]);

  const { profiles } = getState();
  const myId = useAuthStore.getState().user?.id;
  if (profiles[userId]) loadProfile(userId).catch(console.warn);
  if (myId && profiles[myId]) loadProfile(myId).catch(console.warn);
};

export const deletePost = async (postId: string) => {
  await authRequest(`/posts/${postId}`, { method: 'DELETE' });
  const posts = { ...getState().posts };
  delete posts[postId];
  setState({ posts });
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

const fetchFeed = (feed: HomeFeed, page: number) =>
  fetchPosts(`/posts?feed=${FEED_PARAM[feed]}`, page, PAGE_SIZE);

const fetchAuthorPosts = (userId: string, page: number) =>
  fetchPosts(`/users/${userId}/posts`, page, PROFILE_PAGE_SIZE);

async function fetchPosts(path: string, page: number, size: number) {
  const { items, hasMore } = await fetchPage<Post>(path, page, size);
  rememberFollows(items.map(authorOf));
  savePosts(items);
  return { ids: items.map((post) => post.id), hasMore };
}

function savePosts(loaded: Post[]) {
  const entries = loaded.map((post) => {
    const images = post.images.map((image) => ({ ...image, uri: mediaUrl(image.uri) }));
    return [post.id, { ...post, images }];
  });
  setState(({ posts }) => ({ posts: { ...posts, ...Object.fromEntries(entries) } }));
}

function mergeIds(current: string[], loaded: string[]) {
  return [...new Set([...current, ...loaded])];
}

function updatePosts(update: (post: Post) => Post) {
  setState(({ posts }) => ({
    posts: Object.fromEntries(Object.entries(posts).map(([id, post]) => [id, update(post)])),
  }));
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
