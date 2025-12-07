import { User } from "@angular/fire/auth";

export namespace UsersActions {
    export class LoginWithGoogle {
        static readonly type = '[User] LoginWithGoogle';
    }

    export class SignOut {
        static readonly type = '[User] SignOut';
    }
    export class InitializeAuth {
        static readonly type = '[User] InitializeAuth';
    }

    export class GetUserAuth {
        static readonly type = '[User] GetUserAuth';
        constructor(public authUser: User | null) { }
    }

    export class UpdateAccount {
        static readonly type = '[User] UpdateAccount';
        constructor(public payload: any) { }
    }

    export class FetchUserProfile {
        public static readonly type = "[User] FetchUserProfile";
        constructor(public uid: string) { }
    }
}
