import { inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { Store } from "@ngxs/store";
import { filter, Observable, take } from "rxjs";
import { ILogPlay } from "../../shared/types/plays.types";
import { FetchPlay } from "../../log-play/data-access/session-play/session-play.actions";
import { SessionPlayState } from "../../log-play/data-access/session-play/session-play.state";

@Injectable({ providedIn: 'root' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class SessionPlayResolver implements Resolve<any> {
    private _store = inject(Store);

    resolve(route: ActivatedRouteSnapshot): Observable<ILogPlay> {
        this._store.dispatch(new FetchPlay(route.paramMap.get('id') as string));

        return this._store.select(SessionPlayState.selectors.selectedLogPlay).pipe(
            filter(sessionPlay => !!sessionPlay),
            take(1)
        );
    }
}
