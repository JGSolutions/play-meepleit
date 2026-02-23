import { inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { Store } from "@ngxs/store";
import { filter, Observable, take } from "rxjs";
import { UserState } from "../../shared/data-access/user/user.state";
import { FetchUserProfile } from "../../shared/data-access/user/user.actions";
import { IProfile } from "../../shared/data-access/user/user.types";

@Injectable({ providedIn: 'root' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class GameProfileResolver implements Resolve<any> {
    private _store = inject(Store);

    resolve(route: ActivatedRouteSnapshot): Observable<IProfile> {
        this._store.dispatch(new FetchUserProfile(route.paramMap.get('userId') as string));

        return this._store.select(UserState.profile).pipe(
            filter(profile => !!profile),
            take(1)
        );
    }
}
