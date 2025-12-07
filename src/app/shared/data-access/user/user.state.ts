import { Action, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, User, signInWithPopup, user } from '@angular/fire/auth';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { UserStateModel } from './user.types';
import { UsersActions } from './user.actions';
import { UserService } from '../../services/user.service';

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
    private _router: Router = inject(Router);
    private _userService = inject(UserService);

    @Selector()
    static userState(state: UserStateModel) {
        return state.user;
    }

    @Selector()
    static isAuthenticated(state: UserStateModel) {
        return state.user !== null && state.user !== undefined;
    }

    @Selector()
    static isLoading(state: UserStateModel) {
        return state.user === undefined;
    }

    @Action(UsersActions.InitializeAuth)
    initializeAuth(ctx: StateContext<UserStateModel>) {
        return user(this._auth).pipe(
            tap(async (authUser: User | null) => {
                ctx.dispatch(new UsersActions.GetUserAuth(authUser));

                if (authUser) {
                    ctx.dispatch(new UsersActions.UpdateAccount(authUser));
                }
            })
        );
    }

    @Action(UsersActions.LoginWithGoogle)
    async loginWithGoogle(ctx: StateContext<UserStateModel>) {
        const provider = new GoogleAuthProvider();
        provider.addScope('email');

        const userCred = await signInWithPopup(this._auth, provider);

        if (userCred?.user) {
            await this._router.navigate(['/plays']);
        }
    }

    @Action(UsersActions.SignOut)
    async signOut(ctx: StateContext<UserStateModel>) {
        await this._auth.signOut();
        await this._router.navigate(['/login']); // or wherever you want
    }

    @Action(UsersActions.UpdateAccount)
    async updateAccount(ctx: StateContext<UserStateModel>, { payload }: UsersActions.UpdateAccount) {
        this._userService.updateAccount({
            uid: payload.uid,
            displayName: payload.displayName as string,
            photoURL: payload.photoURL as string,
            email: payload.email as string
        });
    }

    @Action(UsersActions.GetUserAuth)
    getUserAuth(ctx: StateContext<UserStateModel>, { authUser }: UsersActions.GetUserAuth) {
        if (authUser === null) {
            return ctx.patchState({ user: null });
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
