import { Action, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, User, signInWithPopup, user } from '@angular/fire/auth';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { IProfile, IUser, UserStateModel } from './user.types';
import { LoginWithGoogle, SignOut, UpdateAccount, GetUserAuth, InitializeAuth, FetchUserProfile } from './user.actions';
import { UserService } from '../../services/user.service';

@SelectorOptions({ injectContainerState: false })
@State<UserStateModel>({
    name: 'user',
    defaults: {
        user: undefined,
        profile: undefined
    },
})
@Injectable()
export class UserState {
    private _auth: Auth = inject(Auth);
    private _router: Router = inject(Router);
    private _userService = inject(UserService);

    @Selector()
    static userState(state: UserStateModel): IUser | null | undefined {
        return state.user;
    }

    @Selector()
    static profile(state: UserStateModel): IProfile | undefined {
        return state.profile;
    }

    @Selector()
    static isAuthenticated(state: UserStateModel) {
        return state.user !== null && state.user !== undefined;
    }

    @Selector()
    static isLoading(state: UserStateModel) {
        return state.user === undefined;
    }

    @Action(InitializeAuth)
    initializeAuth(ctx: StateContext<UserStateModel>) {
        return user(this._auth).pipe(
            tap(async (authUser: User | null) => {
                ctx.dispatch(new GetUserAuth(authUser));

                if (authUser) {
                    ctx.dispatch(new UpdateAccount(authUser));
                }
            })
        );
    }

    @Action(LoginWithGoogle)
    async loginWithGoogle() {
        const provider = new GoogleAuthProvider();
        provider.addScope('email');

        const userCred = await signInWithPopup(this._auth, provider);

        if (userCred?.user) {
            await this._router.navigate(['/plays']);
        }
    }

    @Action(SignOut)
    async signOut() {
        await this._auth.signOut();
        await this._router.navigate(['/login']); // or wherever you want
    }

    @Action(UpdateAccount)
    async updateAccount(ctx: StateContext<UserStateModel>, { payload }: UpdateAccount) {
        this._userService.updateAccount({
            uid: payload.uid,
            displayName: payload.displayName as string,
            photoURL: payload.photoURL as string,
            email: payload.email as string
        });
    }

    @Action(FetchUserProfile)
    async fetchUserProfile(ctx: StateContext<UserStateModel>, { uid }: FetchUserProfile) {
        const payload = await this._userService.getUser(uid as string)
        const p = payload as IUser;

        return ctx.patchState({
            profile: {
                uid: p.uid,
                displayName: p.displayName as string,
                photoURL: p.photoURL as string,
                email: p.email as string
            }
        });
    }

    @Action(GetUserAuth)
    getUserAuth(ctx: StateContext<UserStateModel>, { authUser }: GetUserAuth) {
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
