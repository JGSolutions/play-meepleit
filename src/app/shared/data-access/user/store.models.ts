export enum StateSliceName {
    LIST_PLAYS = 'listPlays',
    VIEW_PLAY = 'viewPlay',
    LOG_PLAY = 'logPlay',
    PROFILE = 'profile'
}
export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
