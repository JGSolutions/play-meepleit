# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `Angular README`, you can find it at [`dataconnect-generated/angular/README.md`](./angular/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*GetCurrentUser*](#getcurrentuser)
  - [*ListUsers*](#listusers)
  - [*ListPlays*](#listplays)
- [**Mutations**](#mutations)
  - [*ClearAllUser*](#clearalluser)
  - [*AddPlay*](#addplay)
  - [*UpsertAccount*](#upsertaccount)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## GetCurrentUser
You can execute the `GetCurrentUser` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getCurrentUser(): QueryPromise<GetCurrentUserData, undefined>;

interface GetCurrentUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCurrentUserData, undefined>;
}
export const getCurrentUserRef: GetCurrentUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getCurrentUser(dc: DataConnect): QueryPromise<GetCurrentUserData, undefined>;

interface GetCurrentUserRef {
  ...
  (dc: DataConnect): QueryRef<GetCurrentUserData, undefined>;
}
export const getCurrentUserRef: GetCurrentUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getCurrentUserRef:
```typescript
const name = getCurrentUserRef.operationName;
console.log(name);
```

### Variables
The `GetCurrentUser` query has no variables.
### Return Type
Recall that executing the `GetCurrentUser` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetCurrentUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetCurrentUserData {
  user?: {
    id: string;
    displayName: string;
    email: string;
    photoURL: string;
  } & User_Key;
}
```
### Using `GetCurrentUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getCurrentUser } from '@dataconnect/generated';


// Call the `getCurrentUser()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getCurrentUser();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getCurrentUser(dataConnect);

console.log(data.user);

// Or, you can use the `Promise` API.
getCurrentUser().then((response) => {
  const data = response.data;
  console.log(data.user);
});
```

### Using `GetCurrentUser`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getCurrentUserRef } from '@dataconnect/generated';


// Call the `getCurrentUserRef()` function to get a reference to the query.
const ref = getCurrentUserRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getCurrentUserRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.user);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.user);
});
```

## ListUsers
You can execute the `ListUsers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listUsers(): QueryPromise<ListUsersData, undefined>;

interface ListUsersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListUsersData, undefined>;
}
export const listUsersRef: ListUsersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listUsers(dc: DataConnect): QueryPromise<ListUsersData, undefined>;

interface ListUsersRef {
  ...
  (dc: DataConnect): QueryRef<ListUsersData, undefined>;
}
export const listUsersRef: ListUsersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listUsersRef:
```typescript
const name = listUsersRef.operationName;
console.log(name);
```

### Variables
The `ListUsers` query has no variables.
### Return Type
Recall that executing the `ListUsers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListUsersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListUsersData {
  users: ({
    id: string;
    displayName: string;
    email: string;
    photoURL: string;
  } & User_Key)[];
}
```
### Using `ListUsers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listUsers } from '@dataconnect/generated';


// Call the `listUsers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listUsers();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listUsers(dataConnect);

console.log(data.users);

// Or, you can use the `Promise` API.
listUsers().then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

### Using `ListUsers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listUsersRef } from '@dataconnect/generated';


// Call the `listUsersRef()` function to get a reference to the query.
const ref = listUsersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listUsersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.users);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

## ListPlays
You can execute the `ListPlays` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listPlays(): QueryPromise<ListPlaysData, undefined>;

interface ListPlaysRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListPlaysData, undefined>;
}
export const listPlaysRef: ListPlaysRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listPlays(dc: DataConnect): QueryPromise<ListPlaysData, undefined>;

interface ListPlaysRef {
  ...
  (dc: DataConnect): QueryRef<ListPlaysData, undefined>;
}
export const listPlaysRef: ListPlaysRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listPlaysRef:
```typescript
const name = listPlaysRef.operationName;
console.log(name);
```

### Variables
The `ListPlays` query has no variables.
### Return Type
Recall that executing the `ListPlays` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListPlaysData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListPlays`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listPlays } from '@dataconnect/generated';


// Call the `listPlays()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listPlays();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listPlays(dataConnect);

console.log(data.plays);

// Or, you can use the `Promise` API.
listPlays().then((response) => {
  const data = response.data;
  console.log(data.plays);
});
```

### Using `ListPlays`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listPlaysRef } from '@dataconnect/generated';


// Call the `listPlaysRef()` function to get a reference to the query.
const ref = listPlaysRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listPlaysRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.plays);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.plays);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## ClearAllUser
You can execute the `ClearAllUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
clearAllUser(): MutationPromise<ClearAllUserData, undefined>;

interface ClearAllUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<ClearAllUserData, undefined>;
}
export const clearAllUserRef: ClearAllUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
clearAllUser(dc: DataConnect): MutationPromise<ClearAllUserData, undefined>;

interface ClearAllUserRef {
  ...
  (dc: DataConnect): MutationRef<ClearAllUserData, undefined>;
}
export const clearAllUserRef: ClearAllUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the clearAllUserRef:
```typescript
const name = clearAllUserRef.operationName;
console.log(name);
```

### Variables
The `ClearAllUser` mutation has no variables.
### Return Type
Recall that executing the `ClearAllUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ClearAllUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ClearAllUserData {
  user_deleteMany: number;
}
```
### Using `ClearAllUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, clearAllUser } from '@dataconnect/generated';


// Call the `clearAllUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await clearAllUser();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await clearAllUser(dataConnect);

console.log(data.user_deleteMany);

// Or, you can use the `Promise` API.
clearAllUser().then((response) => {
  const data = response.data;
  console.log(data.user_deleteMany);
});
```

### Using `ClearAllUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, clearAllUserRef } from '@dataconnect/generated';


// Call the `clearAllUserRef()` function to get a reference to the mutation.
const ref = clearAllUserRef();

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = clearAllUserRef(dataConnect);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_deleteMany);
});
```

## AddPlay
You can execute the `AddPlay` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addPlay(vars?: AddPlayVariables): MutationPromise<AddPlayData, AddPlayVariables>;

interface AddPlayRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: AddPlayVariables): MutationRef<AddPlayData, AddPlayVariables>;
}
export const addPlayRef: AddPlayRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addPlay(dc: DataConnect, vars?: AddPlayVariables): MutationPromise<AddPlayData, AddPlayVariables>;

interface AddPlayRef {
  ...
  (dc: DataConnect, vars?: AddPlayVariables): MutationRef<AddPlayData, AddPlayVariables>;
}
export const addPlayRef: AddPlayRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addPlayRef:
```typescript
const name = addPlayRef.operationName;
console.log(name);
```

### Variables
The `AddPlay` mutation has an optional argument of type `AddPlayVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddPlayVariables {
  score?: number | null;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `AddPlay` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddPlayData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddPlayData {
  play_insert: Play_Key;
}
```
### Using `AddPlay`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addPlay, AddPlayVariables } from '@dataconnect/generated';

// The `AddPlay` mutation has an optional argument of type `AddPlayVariables`:
const addPlayVars: AddPlayVariables = {
  score: ..., // optional
  notes: ..., // optional
};

// Call the `addPlay()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addPlay(addPlayVars);
// Variables can be defined inline as well.
const { data } = await addPlay({ score: ..., notes: ..., });
// Since all variables are optional for this mutation, you can omit the `AddPlayVariables` argument.
const { data } = await addPlay();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addPlay(dataConnect, addPlayVars);

console.log(data.play_insert);

// Or, you can use the `Promise` API.
addPlay(addPlayVars).then((response) => {
  const data = response.data;
  console.log(data.play_insert);
});
```

### Using `AddPlay`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addPlayRef, AddPlayVariables } from '@dataconnect/generated';

// The `AddPlay` mutation has an optional argument of type `AddPlayVariables`:
const addPlayVars: AddPlayVariables = {
  score: ..., // optional
  notes: ..., // optional
};

// Call the `addPlayRef()` function to get a reference to the mutation.
const ref = addPlayRef(addPlayVars);
// Variables can be defined inline as well.
const ref = addPlayRef({ score: ..., notes: ..., });
// Since all variables are optional for this mutation, you can omit the `AddPlayVariables` argument.
const ref = addPlayRef();

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addPlayRef(dataConnect, addPlayVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.play_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.play_insert);
});
```

## UpsertAccount
You can execute the `UpsertAccount` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertAccount(vars: UpsertAccountVariables): MutationPromise<UpsertAccountData, UpsertAccountVariables>;

interface UpsertAccountRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertAccountVariables): MutationRef<UpsertAccountData, UpsertAccountVariables>;
}
export const upsertAccountRef: UpsertAccountRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertAccount(dc: DataConnect, vars: UpsertAccountVariables): MutationPromise<UpsertAccountData, UpsertAccountVariables>;

interface UpsertAccountRef {
  ...
  (dc: DataConnect, vars: UpsertAccountVariables): MutationRef<UpsertAccountData, UpsertAccountVariables>;
}
export const upsertAccountRef: UpsertAccountRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertAccountRef:
```typescript
const name = upsertAccountRef.operationName;
console.log(name);
```

### Variables
The `UpsertAccount` mutation requires an argument of type `UpsertAccountVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertAccountVariables {
  id: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}
```
### Return Type
Recall that executing the `UpsertAccount` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertAccountData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertAccountData {
  user_upsert: User_Key;
}
```
### Using `UpsertAccount`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertAccount, UpsertAccountVariables } from '@dataconnect/generated';

// The `UpsertAccount` mutation requires an argument of type `UpsertAccountVariables`:
const upsertAccountVars: UpsertAccountVariables = {
  id: ..., 
  displayName: ..., // optional
  email: ..., // optional
  photoURL: ..., // optional
};

// Call the `upsertAccount()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertAccount(upsertAccountVars);
// Variables can be defined inline as well.
const { data } = await upsertAccount({ id: ..., displayName: ..., email: ..., photoURL: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertAccount(dataConnect, upsertAccountVars);

console.log(data.user_upsert);

// Or, you can use the `Promise` API.
upsertAccount(upsertAccountVars).then((response) => {
  const data = response.data;
  console.log(data.user_upsert);
});
```

### Using `UpsertAccount`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertAccountRef, UpsertAccountVariables } from '@dataconnect/generated';

// The `UpsertAccount` mutation requires an argument of type `UpsertAccountVariables`:
const upsertAccountVars: UpsertAccountVariables = {
  id: ..., 
  displayName: ..., // optional
  email: ..., // optional
  photoURL: ..., // optional
};

// Call the `upsertAccountRef()` function to get a reference to the mutation.
const ref = upsertAccountRef(upsertAccountVars);
// Variables can be defined inline as well.
const ref = upsertAccountRef({ id: ..., displayName: ..., email: ..., photoURL: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertAccountRef(dataConnect, upsertAccountVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_upsert);
});
```

