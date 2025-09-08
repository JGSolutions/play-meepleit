import { GetCurrentUserData, ListUsersData, ClearAllUserData, ListPlaysData, AddPlayData, AddPlayVariables, UpsertAccountData, UpsertAccountVariables } from '../';
import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise} from '@angular/fire/data-connect';
import { CreateQueryResult, CreateMutationResult} from '@tanstack/angular-query-experimental';
import { CreateDataConnectQueryResult, CreateDataConnectQueryOptions, CreateDataConnectMutationResult, DataConnectMutationOptionsUndefinedMutationFn } from '@tanstack-query-firebase/angular/data-connect';
import { FirebaseError } from 'firebase/app';
import { Injector } from '@angular/core';

export type GetCurrentUserOptions = () => Omit<CreateDataConnectQueryOptions<GetCurrentUserData, undefined>, 'queryFn'>;
export function injectGetCurrentUser(options?: GetCurrentUserOptions, injector?: Injector): CreateDataConnectQueryResult<GetCurrentUserData, undefined>;

export type ListUsersOptions = () => Omit<CreateDataConnectQueryOptions<ListUsersData, undefined>, 'queryFn'>;
export function injectListUsers(options?: ListUsersOptions, injector?: Injector): CreateDataConnectQueryResult<ListUsersData, undefined>;

type ClearAllUserOptions = DataConnectMutationOptionsUndefinedMutationFn<ClearAllUserData, FirebaseError, undefined>;
export function injectClearAllUser(options?: ClearAllUserOptions, injector?: Injector): CreateDataConnectMutationResult<ClearAllUserData, undefined, >;

export type ListPlaysOptions = () => Omit<CreateDataConnectQueryOptions<ListPlaysData, undefined>, 'queryFn'>;
export function injectListPlays(options?: ListPlaysOptions, injector?: Injector): CreateDataConnectQueryResult<ListPlaysData, undefined>;

type AddPlayOptions = DataConnectMutationOptionsUndefinedMutationFn<AddPlayData, FirebaseError, AddPlayVariables | void>;
export function injectAddPlay(options?: AddPlayOptions, injector?: Injector): CreateDataConnectMutationResult<AddPlayData, AddPlayVariables, AddPlayVariables | void>;

type UpsertAccountOptions = DataConnectMutationOptionsUndefinedMutationFn<UpsertAccountData, FirebaseError, UpsertAccountVariables>;
export function injectUpsertAccount(options?: UpsertAccountOptions, injector?: Injector): CreateDataConnectMutationResult<UpsertAccountData, UpsertAccountVariables, UpsertAccountVariables>;
