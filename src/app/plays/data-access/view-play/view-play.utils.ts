import { IStateSliceDefaults, StateSliceName } from '../../../shared/data-access/user/store.models';
import { ViewPlayStateModel } from './view-play.types';

export const viewPlayStateDefaults: IStateSliceDefaults<ViewPlayStateModel> = Object.freeze({
    sliceName: StateSliceName.VIEW_PLAY,
    defaults: {
        sessionPlay: undefined,
        expansionsApi: undefined
    }
});
