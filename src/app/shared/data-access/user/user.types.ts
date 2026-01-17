export interface IProfile {
    uid?: string;
    displayName: string;
    photoURL: string;
    email?: string;
}

export interface IUser {
    uid: string;
    displayName: string;
    photoURL: string;
    email?: string;
}

export interface UserStateModel {
    user: IUser | null | undefined;
    profile: IProfile | undefined;
}
