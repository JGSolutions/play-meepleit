export interface IProfile {
  photoURL: string;
  displayName: string;
  username?: string;
  uid?: string;
  loginType?: 'google.com' | 'facebook.com';
}

export interface IUserType {
    uid: string;
    displayName: string;
    photoURL: string;
    email?: string;
    loginType?: 'google.com' | 'facebook.com';
}

export interface UserStateModel {
    user: IUserType | null | undefined;
    profile: IProfile | undefined;
}
