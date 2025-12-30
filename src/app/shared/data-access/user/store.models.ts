export enum StateSliceName {
    LIST_PLAYS = 'listPlays',
    LOG_PLAY = 'logPlay'
}
export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
