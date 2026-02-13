export enum StateSliceName {
    LIST_PLAYS = 'listPlays',
    SESSION_PLAY = 'sessionPlay',
    PROFILE = 'profile',
    GAME_PROFILE = 'gameProfile'
}
export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
