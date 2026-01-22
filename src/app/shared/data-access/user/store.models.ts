export enum StateSliceName {
    LIST_PLAYS = 'listPlays',
    LOG_PLAY = 'logPlay',
    PROFILE = 'profile'
}
export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
