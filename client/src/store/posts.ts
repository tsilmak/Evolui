import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { useRequest } from '@/hooks/use-request';
import { mediaUrl } from '@/lib/api';
import { uploadImage, type PickedImage } from '@/lib/upload';
import { authRequest, fetchPage, refreshUser, useAuthStore, type User } from '@/store/auth';
import type { WeekSummary } from '@/store/history';
import { rememberFollows, type UserProfile } from '@/store/users';

export const HOME_FEEDS = ['Amigos', 'Ginásio'] as const;

export type HomeFeed = (typeof HOME_FEEDS)[number];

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

type WorkoutSummary = {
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

type UserStats = { workouts: number; followers: number; following: number };

type Profile = { user: UserProfile; stats: UserStats; postIds: string[]; hasMore: boolean };

type Status = 'loading' | 'ready' | 'error';

type PostsState = {
  posts: Record<string, Post>;
  activeFeed: HomeFeed;
  feedIds: string[];
  feedStatus: Status;
  feedHasMore: boolean;
  profiles: Record<string, Profile>;
  weeks: WeekSummary[] | null;
  comments: Record<string, PostComment[]>;
  followRequests: UserProfile[] | null;
};

const initialState: PostsState = {
  posts: {},
  activeFeed: 'Amigos',
  feedIds: [],
  feedStatus: 'loading',
  feedHasMore: false,
  profiles: {},
  weeks: null,
  comments: {},
  followRequests: null,
};

const usePostsStore = create<PostsState>(() => initialState);

const { setState, getState } = usePostsStore;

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

export function useComments(postId: string) {
  const comments = usePostsStore((s) => s.comments[postId]);
  const { error, reload } = useRequest(postId, loadComments);

  return { comments, error, reload };
}

export function useProfile(userId: string | undefined, load = loadProfile) {
  const profile = usePostsStore((s) => (userId ? s.profiles[userId] : undefined));
  const posts = usePosts(profile?.postIds ?? []);
  const { error, reload } = useRequest(userId, load);
  const loadMore = () => (userId ? loadMoreProfilePosts(userId) : Promise.resolve());

  return { profile, posts, error, reload, loadMore };
}

export function useMyProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  const profile = useProfile(userId, loadMyProfile);
  const weeks = usePostsStore((s) => s.weeks);

  return { ...profile, weeks };
}

export function useFollowRequests() {
  const user = useAuthStore((s) => s.user);
  const requests = usePostsStore((s) => s.followRequests);
  const { error, reload } = useRequest(
    user?.privateAccount ? user.id : undefined,
    loadFollowRequests
  );

  if (!user?.privateAccount) return { requests: [], loading: false, error: null, reload };
  return { requests: requests ?? [], loading: !requests && !error, error, reload };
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
    const { ids, hasMore } = await fetchFeed(feed);
    if (getState().activeFeed !== feed) return;
    setState({ feedIds: ids, feedStatus: 'ready', feedHasMore: hasMore });
  } catch {
    if (getState().activeFeed === feed) setState({ feedStatus: 'error' });
  }
};

const loadMoreFeed = async () => {
  const { activeFeed, feedIds, feedHasMore, feedStatus } = getState();
  if (!feedHasMore || feedStatus === 'loading' || loadingMore) return;

  loadingMore = true;
  try {
    const { ids, hasMore } = await fetchFeed(activeFeed, feedIds);
    if (getState().feedIds === feedIds) setState({ feedIds: ids, feedHasMore: hasMore });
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
    fetchAuthorPosts(userId),
  ]);

  rememberFollows([user]);
  setState(({ profiles }) => ({
    profiles: { ...profiles, [userId]: { user, stats, postIds, hasMore } },
  }));
};

const loadMyProfile = async (userId: string) => {
  refreshUser().catch(console.warn);
  await Promise.all([loadProfile(userId), loadWeeks()]);
};

const loadMoreProfilePosts = async (userId: string) => {
  const profile = getState().profiles[userId];
  const { ids: postIds, hasMore } = await fetchAuthorPosts(userId, profile.postIds);
  if (getState().profiles[userId] !== profile) return;

  setState(({ profiles }) => ({
    profiles: { ...profiles, [userId]: { ...profile, postIds, hasMore } },
  }));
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

  const { feedIds, profiles } = getState();
  const myId = useAuthStore.getState().user?.id;
  if (feedIds.length === 0) loadFeed();
  if (profiles[userId]) loadProfile(userId).catch(console.warn);
  if (myId && profiles[myId]) loadProfile(myId).catch(console.warn);
};

const loadFollowRequests = async () => {
  const followRequests = await authRequest<UserProfile[]>('/users/me/follow-requests');
  setState({ followRequests });
};

export const answerFollowRequest = async (requesterId: string, accept: boolean) => {
  await authRequest(`/users/me/follow-requests/${requesterId}`, {
    method: accept ? 'POST' : 'DELETE',
  });
  setState(({ followRequests }) => ({
    followRequests: followRequests?.filter((requester) => requester.id !== requesterId) ?? null,
  }));
  const myId = useAuthStore.getState().user?.id;
  if (myId) loadProfile(myId).catch(console.warn);
};

export const deletePost = async (postId: string) => {
  await authRequest(`/posts/${postId}`, { method: 'DELETE' });
  const posts = { ...getState().posts };
  delete posts[postId];
  setState({ posts });
};

const loadComments = async (postId: string) =>
  setComments(postId, await authRequest<PostComment[]>(`/posts/${postId}/comments`));

export const addComment = async (postId: string, text: string) => {
  const comment = await authRequest<PostComment>(`/posts/${postId}/comments`, {
    method: 'POST',
    body: { text },
  });
  setComments(postId, [...(getState().comments[postId] ?? []), comment]);
};

export const deleteComment = async (postId: string, commentId: string) => {
  await authRequest(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' });
  setComments(
    postId,
    getState().comments[postId].filter((comment) => comment.id !== commentId)
  );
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

const fetchFeed = (feed: HomeFeed, loadedIds?: string[]) =>
  fetchPosts(`/posts?feed=${FEED_PARAM[feed]}`, PAGE_SIZE, loadedIds);

const fetchAuthorPosts = (userId: string, loadedIds?: string[]) =>
  fetchPosts(`/users/${userId}/posts`, PROFILE_PAGE_SIZE, loadedIds);

async function fetchPosts(path: string, size: number, loadedIds: string[] = []) {
  const { posts } = getState();
  const existingIds = loadedIds.filter((id) => posts[id]);
  const { items, hasMore } = await fetchPage<Post>(path, existingIds.length, size);
  rememberFollows(items.map(authorOf));
  savePosts(items);
  return { ids: [...new Set([...existingIds, ...items.map((post) => post.id)])], hasMore };
}

function savePosts(loaded: Post[]) {
  const entries = loaded.map((post) => {
    const images = post.images.map((image) => ({ ...image, uri: mediaUrl(image.uri) }));
    return [post.id, { ...post, images }];
  });
  setState(({ posts }) => ({ posts: { ...posts, ...Object.fromEntries(entries) } }));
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

function setComments(postId: string, comments: PostComment[]) {
  setState((state) => ({ comments: { ...state.comments, [postId]: comments } }));
  updatePosts((post) => (post.id === postId ? { ...post, commentCount: comments.length } : post));
}
