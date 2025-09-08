import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddPlayData {
  play_insert: Play_Key;
}

export interface AddPlayVariables {
  score?: number | null;
  notes?: string | null;
}

export interface ClearAllUserData {
  user_deleteMany: number;
}

export interface Game_Key {
  id: UUIDString;
  __typename?: 'Game_Key';
}

export interface GetCurrentUserData {
  user?: {
    id: string;
    displayName: string;
    email: string;
    photoURL: string;
  } & User_Key;
}

export interface ListPlaysData {
  plays: ({
    id: string;
    score: number;
    notes: string;
    user: {
      id: string;
      email: string;
    } & User_Key;
  } & Play_Key)[];
}

export interface ListUsersData {
  users: ({
    id: string;
    displayName: string;
    email: string;
    photoURL: string;
  } & User_Key)[];
}

export interface Play_Key {
  id: string;
  __typename?: 'Play_Key';
}

export interface UpsertAccountData {
  user_upsert: User_Key;
}

export interface UpsertAccountVariables {
  id: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

export interface User_Key {
  id: string;
  __typename?: 'User_Key';
}

interface GetCurrentUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCurrentUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetCurrentUserData, undefined>;
  operationName: string;
}
export const getCurrentUserRef: GetCurrentUserRef;

export function getCurrentUser(): QueryPromise<GetCurrentUserData, undefined>;
export function getCurrentUser(dc: DataConnect): QueryPromise<GetCurrentUserData, undefined>;

interface ListUsersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListUsersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListUsersData, undefined>;
  operationName: string;
}
export const listUsersRef: ListUsersRef;

export function listUsers(): QueryPromise<ListUsersData, undefined>;
export function listUsers(dc: DataConnect): QueryPromise<ListUsersData, undefined>;

interface ClearAllUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<ClearAllUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<ClearAllUserData, undefined>;
  operationName: string;
}
export const clearAllUserRef: ClearAllUserRef;

export function clearAllUser(): MutationPromise<ClearAllUserData, undefined>;
export function clearAllUser(dc: DataConnect): MutationPromise<ClearAllUserData, undefined>;

interface ListPlaysRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListPlaysData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListPlaysData, undefined>;
  operationName: string;
}
export const listPlaysRef: ListPlaysRef;

export function listPlays(): QueryPromise<ListPlaysData, undefined>;
export function listPlays(dc: DataConnect): QueryPromise<ListPlaysData, undefined>;

interface AddPlayRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: AddPlayVariables): MutationRef<AddPlayData, AddPlayVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: AddPlayVariables): MutationRef<AddPlayData, AddPlayVariables>;
  operationName: string;
}
export const addPlayRef: AddPlayRef;

export function addPlay(vars?: AddPlayVariables): MutationPromise<AddPlayData, AddPlayVariables>;
export function addPlay(dc: DataConnect, vars?: AddPlayVariables): MutationPromise<AddPlayData, AddPlayVariables>;

interface UpsertAccountRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertAccountVariables): MutationRef<UpsertAccountData, UpsertAccountVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertAccountVariables): MutationRef<UpsertAccountData, UpsertAccountVariables>;
  operationName: string;
}
export const upsertAccountRef: UpsertAccountRef;

export function upsertAccount(vars: UpsertAccountVariables): MutationPromise<UpsertAccountData, UpsertAccountVariables>;
export function upsertAccount(dc: DataConnect, vars: UpsertAccountVariables): MutationPromise<UpsertAccountData, UpsertAccountVariables>;

