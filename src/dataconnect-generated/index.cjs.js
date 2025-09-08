const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'tracker-meepleit-service',
  location: 'northamerica-northeast1'
};
exports.connectorConfig = connectorConfig;

const getCurrentUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCurrentUser');
}
getCurrentUserRef.operationName = 'GetCurrentUser';
exports.getCurrentUserRef = getCurrentUserRef;

exports.getCurrentUser = function getCurrentUser(dc) {
  return executeQuery(getCurrentUserRef(dc));
};

const listUsersRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListUsers');
}
listUsersRef.operationName = 'ListUsers';
exports.listUsersRef = listUsersRef;

exports.listUsers = function listUsers(dc) {
  return executeQuery(listUsersRef(dc));
};

const clearAllUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ClearAllUser');
}
clearAllUserRef.operationName = 'ClearAllUser';
exports.clearAllUserRef = clearAllUserRef;

exports.clearAllUser = function clearAllUser(dc) {
  return executeMutation(clearAllUserRef(dc));
};

const listPlaysRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPlays');
}
listPlaysRef.operationName = 'ListPlays';
exports.listPlaysRef = listPlaysRef;

exports.listPlays = function listPlays(dc) {
  return executeQuery(listPlaysRef(dc));
};

const addPlayRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddPlay', inputVars);
}
addPlayRef.operationName = 'AddPlay';
exports.addPlayRef = addPlayRef;

exports.addPlay = function addPlay(dcOrVars, vars) {
  return executeMutation(addPlayRef(dcOrVars, vars));
};

const upsertAccountRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertAccount', inputVars);
}
upsertAccountRef.operationName = 'UpsertAccount';
exports.upsertAccountRef = upsertAccountRef;

exports.upsertAccount = function upsertAccount(dcOrVars, vars) {
  return executeMutation(upsertAccountRef(dcOrVars, vars));
};
