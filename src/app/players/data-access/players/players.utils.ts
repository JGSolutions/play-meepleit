import { IStateSliceDefaults, StateSliceName } from '../../../shared/data-access/user/store.models';
import { PlayersStateModel } from './players.types';

export const playersStateDefaults: IStateSliceDefaults<PlayersStateModel> = Object.freeze({
    sliceName: StateSliceName.PLAYERS,
    defaults: {
        players: undefined,
    },
});
