import { create } from 'zustand';

import { authRequest, fetchPage } from '@/store/auth';

export type UserProfile = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  privateAccount: boolean;
  following: boolean;
  requested: boolean;
};

export type FollowState = Pick<UserProfile, 'id' | 'following' | 'requested'>;

export type ConnectionList = 'followers' | 'following';

const useFollowsStore = create<Record<string, FollowState>>(() => ({}));

export const useFollow = (user: FollowState) => useFollowsStore((s) => s[user.id] ?? user);

export const rememberFollows = (users: FollowState[]) =>
  useFollowsStore.setState(Object.fromEntries(users.map((user) => [user.id, user])));

export const resetFollows = () => useFollowsStore.setState({}, true);

export const searchUsers = async (query: string) => {
  const users = await authRequest<UserProfile[]>(`/users?q=${encodeURIComponent(query)}`);
  rememberFollows(users);
  return users;
};

export const fetchConnections = async (userId: string, list: ConnectionList, offset: number) => {
  const result = await fetchPage<UserProfile>(`/users/${userId}/${list}`, offset, 30);
  rememberFollows(result.items);
  return result;
};

export const fetchFollowRequests = () => authRequest<UserProfile[]>('/users/me/follow-requests');

export const answerFollowRequest = (requesterId: string, accept: boolean) =>
  authRequest(`/users/me/follow-requests/${requesterId}`, { method: accept ? 'POST' : 'DELETE' });
