export enum StateSliceName {
    LIST_PLAYS = 'listPlays',
    SESSION_PLAY = 'sessionPlay',
    PROFILE = 'profile',
    GAME_PROFILE = 'gameProfile',
    VARIANTS = 'variants',
    EXPANSIONS = 'expansions',
    BOARD_GAMES = 'boardGames',
    PLAYERS = 'players',
    NOTES = 'notes'
}
export interface IStateSliceDefaults<T> {
    sliceName: StateSliceName;
    defaults: T;
}
