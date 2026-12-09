import { generatedEnv } from './env.generated';

const firebaseConfig = {
    projectId: 'board-games-315b9',
    appId: '1:190900151328:web:e220b7d7e842357fab0845',
    storageBucket: 'board-games-315b9.appspot.com',
    apiKey: generatedEnv.firebaseApiKey,
    authDomain: 'board-games-315b9.firebaseapp.com',
    messagingSenderId: '190900151328',
    measurementId: 'G-ZG46LP55WK',
};

export const environment = {
    firebase: firebaseConfig,
    appName: 'Play MeepleIt',
    production: true,
    // cloudServerApi: 'http://127.0.0.1:5001/board-games-315b9/us-central1/widgets',
    cloudServerApi: 'https://apiwidget-6czzgjavda-uc.a.run.app',
    domainApi: 'https://plays.meepleit.com/',
    useEmulators: false
};
