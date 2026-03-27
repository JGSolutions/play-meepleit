import { IStateSliceDefaults, StateSliceName } from '../user/store.models';
import { SessionsStateModel } from './sessions.types';

export const sessionsStateDefaults: IStateSliceDefaults<SessionsStateModel> = Object.freeze({
    sliceName: StateSliceName.SESSIONS,
    defaults: {
        sessionsByGameId: {},
        sessions: undefined,
    },
});
