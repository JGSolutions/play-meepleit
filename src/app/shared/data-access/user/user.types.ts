export interface IProfile {
  photoURL: string;
  displayName: string;
  username?: string;
  uid?: string;
}

export interface IUser {
    uid: string;
    displayName: string;
    photoURL: string;
    email?: string;
}

export interface UserStateModel {
    user: IUser | null | undefined;
}
