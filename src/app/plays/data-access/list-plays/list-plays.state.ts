import { createPropertySelectors, SelectorOptions, State } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayService } from '../../../shared/services/log-play.service';
import { ListPlaysStateModel } from './list-plays.types';

@SelectorOptions({ injectContainerState: false })
@State<ListPlaysStateModel>({
    name: 'listPlays',
    defaults: {
        plays: undefined
    },
})
@Injectable()
export class ListPlaysState {
    private _logPlayService = inject(LogPlayService);

    public static selectors = createPropertySelectors<ListPlaysStateModel>(ListPlaysState);

    // @Action(InitializeAuth)
    // initializeAuth(ctx: StateContext<UserStateModel>) {
    //     return user(this._auth).pipe(
    //         tap(async (authUser: User | null) => {
    //             ctx.dispatch(new GetUserAuth(authUser));

    //             if (authUser) {
    //                 ctx.dispatch(new UpdateAccount(authUser));
    //             }
    //         })
    //     );
    // }
}
