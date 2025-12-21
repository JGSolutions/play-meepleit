export enum StateSliceName {
    LIST_PLAYS = 'listPlays'
}

export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
