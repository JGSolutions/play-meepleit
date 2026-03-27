import { IStateSliceDefaults, StateSliceName } from '../../../shared/data-access/user/store.models';
import { ListPlaysStateModel } from './list-plays.types';

export const listPlaysStateDefaults: IStateSliceDefaults<ListPlaysStateModel> = Object.freeze({
    sliceName: StateSliceName.LIST_PLAYS,
    defaults: {
        plays: undefined,
        sessionPlayDraft: undefined,
    }
});
