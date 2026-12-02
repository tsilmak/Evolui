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

export type ConnectionList = 'followers' | 'following';

export const searchUsers = (query: string) =>
  authRequest<UserProfile[]>(`/users?q=${encodeURIComponent(query)}`);

export const fetchConnections = (userId: string, list: ConnectionList, page: number) =>
  fetchPage<UserProfile>(`/users/${userId}/${list}`, page, 30);

export const fetchFollowRequests = () => authRequest<UserProfile[]>('/users/me/follow-requests');

export const answerFollowRequest = (requesterId: string, accept: boolean) =>
  authRequest(`/users/me/follow-requests/${requesterId}`, { method: accept ? 'POST' : 'DELETE' });
