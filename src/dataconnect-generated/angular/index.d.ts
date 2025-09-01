import { GetCurrentUserData, ListUsersData, ClearAllUserData, UpsertAccountData, UpsertAccountVariables } from '../';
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

type UpsertAccountOptions = DataConnectMutationOptionsUndefinedMutationFn<UpsertAccountData, FirebaseError, UpsertAccountVariables>;
export function injectUpsertAccount(options?: UpsertAccountOptions, injector?: Injector): CreateDataConnectMutationResult<UpsertAccountData, UpsertAccountVariables, UpsertAccountVariables>;
