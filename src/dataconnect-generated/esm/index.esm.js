import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'tracker-meepleit-service',
  location: 'northamerica-northeast1'
};

export const getCurrentUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCurrentUser');
}
getCurrentUserRef.operationName = 'GetCurrentUser';

export function getCurrentUser(dc) {
  return executeQuery(getCurrentUserRef(dc));
}

export const listUsersRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListUsers');
}
listUsersRef.operationName = 'ListUsers';

export function listUsers(dc) {
  return executeQuery(listUsersRef(dc));
}

export const clearAllUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ClearAllUser');
}
clearAllUserRef.operationName = 'ClearAllUser';

export function clearAllUser(dc) {
  return executeMutation(clearAllUserRef(dc));
}

export const listPlaysRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPlays');
}
listPlaysRef.operationName = 'ListPlays';

export function listPlays(dc) {
  return executeQuery(listPlaysRef(dc));
}

export const addPlayRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddPlay', inputVars);
}
addPlayRef.operationName = 'AddPlay';

export function addPlay(dcOrVars, vars) {
  return executeMutation(addPlayRef(dcOrVars, vars));
}

export const upsertAccountRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertAccount', inputVars);
}
upsertAccountRef.operationName = 'UpsertAccount';

export function upsertAccount(dcOrVars, vars) {
  return executeMutation(upsertAccountRef(dcOrVars, vars));
}

