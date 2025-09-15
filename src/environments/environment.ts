// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  // apiKey: "AIzaSyBoHUgyy0ND0MqKLAxlnXDuJizVEpxZYS4",
  // authDomain: "tracker-meepleit.firebaseapp.com",
  // projectId: "tracker-meepleit",
  // storageBucket: "tracker-meepleit.firebasestorage.app",
  // messagingSenderId: "930890973611",
  // appId: "1:930890973611:web:806de273d2f06ef5ad12ee",
  // measurementId: "G-4GPW3RYBBC"

    projectId: 'board-games-315b9',
    appId: '1:190900151328:web:e220b7d7e842357fab0845',
    storageBucket: 'board-games-315b9.appspot.com',
    apiKey: 'AIzaSyBq6jnkHLS7aOvMFRiiezr5LH0p7BmmUw8',
    authDomain: 'board-games-315b9.firebaseapp.com',
    messagingSenderId: '190900151328',
    measurementId: 'G-ZG46LP55WK',
};

// const analytics = getAnalytics(app);

export const environment = {
  firebase: firebaseConfig,
  appName: 'Tracker MeepleIt',
  production: false,
  // cloudServerApi: 'http://127.0.0.1:5001/board-games-315b9/us-central1/apiWidget',
  // cloudServerApi: 'https://apiwidget-6czzgjavda-uc.a.run.app',
  domainApi: 'http://localhost:4200',
  useEmulators: true
};
