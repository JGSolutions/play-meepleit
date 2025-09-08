import { getCurrentUserRef, listUsersRef, clearAllUserRef, listPlaysRef, addPlayRef, upsertAccountRef } from '../../';
import { DataConnect, CallerSdkTypeEnum } from '@angular/fire/data-connect';
import { injectDataConnectQuery, injectDataConnectMutation } from '@tanstack-query-firebase/angular/data-connect';
import { inject, EnvironmentInjector } from '@angular/core';
export function injectGetCurrentUser(options, injector) {
  const finalInjector = injector || inject(EnvironmentInjector);
  const dc = finalInjector.get(DataConnect);
  return injectDataConnectQuery(() => {
    const addOpn = options && options();
    return {
      queryFn: () =>  getCurrentUserRef(dc),
      ...addOpn
    };
  }, finalInjector, CallerSdkTypeEnum.GeneratedAngular);
}

export function injectListUsers(options, injector) {
  const finalInjector = injector || inject(EnvironmentInjector);
  const dc = finalInjector.get(DataConnect);
  return injectDataConnectQuery(() => {
    const addOpn = options && options();
    return {
      queryFn: () =>  listUsersRef(dc),
      ...addOpn
    };
  }, finalInjector, CallerSdkTypeEnum.GeneratedAngular);
}

export function injectClearAllUser(args, injector) {
  return injectDataConnectMutation(clearAllUserRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

export function injectListPlays(options, injector) {
  const finalInjector = injector || inject(EnvironmentInjector);
  const dc = finalInjector.get(DataConnect);
  return injectDataConnectQuery(() => {
    const addOpn = options && options();
    return {
      queryFn: () =>  listPlaysRef(dc),
      ...addOpn
    };
  }, finalInjector, CallerSdkTypeEnum.GeneratedAngular);
}

export function injectAddPlay(args, injector) {
  return injectDataConnectMutation(addPlayRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

export function injectUpsertAccount(args, injector) {
  return injectDataConnectMutation(upsertAccountRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

