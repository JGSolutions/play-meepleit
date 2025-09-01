import { Action, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, User, signInWithPopup, user } from '@angular/fire/auth';
import { Observable, startWith, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { IUserType, UserStateModel } from './user.types';
import { UsersActions } from './user.actions';
import { UserService } from './user.service';
import { isUndefined as _isUndefined } from 'lodash-es'
import { upsertAccount, getCurrentUser } from '@dataconnect/generated';

@SelectorOptions({ injectContainerState: false })
@State<UserStateModel>({
    name: 'user',
    defaults: {
        user: undefined
    },
})
@Injectable()
export class UserState {
    private _auth: Auth = inject(Auth);
    private _authState$:  Observable<User | null>;
    private _authStateSubscription: Subscription | undefined;

    constructor(
        private _router: Router,
        private _userService: UserService,
        private _store: Store
    ) {
      this._authState$ = user(this._auth);
    }

    ngxsOnInit(ctx: StateContext<UserStateModel>) {
        this._authStateSubscription = this._authState$.pipe(
            startWith(undefined),
        ).subscribe(async (authUser: User | null | undefined) => {
            // this._store.dispatch(new UsersActions.GetUserAuth(authUser ? authUser : authUser));

            if (authUser !== null && !_isUndefined(authUser)) {
                // this._store.dispatch(new UsersActions.UpdateAccount(authUser));
                await upsertAccount({
                  id: authUser.uid,
                  displayName: authUser.displayName as string,
                  email: authUser.email as string,
                  photoURL: authUser.photoURL as string,
                });

                const gg = await getCurrentUser();
                console.log(gg);
                this._router.navigate(['/', 'plays']);
            }
        });
    }

    ngxsOnDestroy() {
        this._authStateSubscription?.unsubscribe();
    }

    @Selector()
    static userState(state: UserStateModel) {
        return state.user;
    }

    @Action(UsersActions.LoginWithGoogle)
    async _loginWithGoogle() {
        const provider = new GoogleAuthProvider();
        provider.addScope('email');

        const userCred = await signInWithPopup(this._auth, provider);

        if (userCred && userCred.user) {
            await this._router.navigate(['plays']);
        }
    }

    @Action(UsersActions.SignOut)
    async _signOut() {
        return await this._auth.signOut();
    }

    @Action(UsersActions.FetchUserProfile)
    fetchUserProfile(ctx: StateContext<UserStateModel>, { uid }: UsersActions.FetchUserProfile) {
      // return this._userService.getUser(uid as string).pipe(
      //     map((payload) => {
      //       const p = payload as IUserType;
      //       return ctx.patchState({
      //           profile: {
      //               photoURL: p?.photoURL,
      //               displayName: p.displayName,
      //               uid: p.uid,
      //               loginType: p.loginType
      //           }
      //       });
      //     })
      // );
    }

    @Action(UsersActions.UpdateAccount)
    _updateAccount({}: StateContext<UserStateModel>, { payload }: UsersActions.UpdateAccount) {
        const userPayload: IUserType = {
            uid: payload.uid,
            email: payload.email || payload.providerData[0].email,
            displayName: payload.displayName,
            photoURL: payload.photoURL
        }

        return this._userService.updateAccount(userPayload);
    }

    @Action(UsersActions.GetUserAuth)
    private _getUserAuth(ctx: StateContext<UserStateModel>, { authUser }: UsersActions.GetUserAuth) {
        // Auth is loading...
        if (_isUndefined(authUser)) {
            return ctx.patchState({
                user: undefined,
            });
        }

        // Auth is not authenticated after loaded...
        if (authUser === null) {
            return ctx.patchState({
                user: null,
            });
        }

        return ctx.patchState({
            user: {
                uid: authUser.uid,
                displayName: authUser.displayName as string,
                photoURL: authUser.photoURL as string,
                email: authUser.email as string
            },
        });
    }
}
