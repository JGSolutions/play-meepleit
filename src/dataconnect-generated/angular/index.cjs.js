const { getCurrentUserRef, listUsersRef, clearAllUserRef, listPlaysRef, addPlayRef, upsertAccountRef } = require('../');
const { DataConnect, CallerSdkTypeEnum } = require('@angular/fire/data-connect');
const { injectDataConnectQuery, injectDataConnectMutation } = require('@tanstack-query-firebase/angular/data-connect');
const { inject, EnvironmentInjector } = require('@angular/core');

exports.injectGetCurrentUser = function injectGetCurrentUser(options, injector) {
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

exports.injectListUsers = function injectListUsers(options, injector) {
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

exports.injectClearAllUser = function injectClearAllUser(args, injector) {
  return injectDataConnectMutation(clearAllUserRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

exports.injectListPlays = function injectListPlays(options, injector) {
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

exports.injectAddPlay = function injectAddPlay(args, injector) {
  return injectDataConnectMutation(addPlayRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

exports.injectUpsertAccount = function injectUpsertAccount(args, injector) {
  return injectDataConnectMutation(upsertAccountRef, args, injector, CallerSdkTypeEnum.GeneratedAngular);
}

