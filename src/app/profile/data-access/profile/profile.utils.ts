import { IStateSliceDefaults, StateSliceName } from '../../../shared/data-access/user/store.models';
import { EDateFilter, ProfileStateModel } from './profile.types';

export const profileStateDefaults: IStateSliceDefaults<ProfileStateModel> = Object.freeze({
    sliceName: StateSliceName.PROFILE,
    defaults: {
        sessionPlays: undefined,
        dateFilter: EDateFilter.SEVEN_DAYS,
        totalSessionPlaysCount: undefined,
        month: undefined
    }
});
