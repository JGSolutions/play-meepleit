const firebaseConfig = {
  apiKey: "AIzaSyBoHUgyy0ND0MqKLAxlnXDuJizVEpxZYS4",
  authDomain: "tracker-meepleit.firebaseapp.com",
  projectId: "tracker-meepleit",
  storageBucket: "tracker-meepleit.firebasestorage.app",
  messagingSenderId: "930890973611",
  appId: "1:930890973611:web:806de273d2f06ef5ad12ee",
  measurementId: "G-4GPW3RYBBC"
};

export const environment = {
  firebase: firebaseConfig,
  appName: 'Tracker MeepleIt',
  production: true,
  // cloudServerApi: 'http://127.0.0.1:5001/board-games-315b9/us-central1/widgets',
  cloudServerApi: 'https://apiwidget-6czzgjavda-uc.a.run.app',
  domainApi: 'https://meepleit.com/',
  useEmulators: false
};
