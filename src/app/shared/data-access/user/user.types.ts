export interface IProfile {
  photoURL: string;
  displayName: string;
  username?: string;
  uid?: string;
}

export interface IUserType {
    uid: string;
    displayName: string;
    photoURL: string;
    email?: string;
}

export interface UserStateModel {
    user: IUserType | null | undefined;
}
