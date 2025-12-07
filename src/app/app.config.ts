import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideStore } from '@ngxs/store';
import { getApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getAnalytics, provideAnalytics, ScreenTrackingService, UserTrackingService } from '@angular/fire/analytics';
import { environment } from '../environments/environment';
import { UserState } from './shared/data-access/user/user.state';
import { getAI, GoogleAIBackend } from '@angular/fire/ai';
import { provideAI } from '@angular/fire/ai';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { UserService } from './shared/services/user.service';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

// export function dataConnectFactory() {
//     const app = getApp();
//     const dc = getDataConnect(app, connectorConfig);

//     if (environment.useEmulators) {
//         connectDataConnectEmulator(dc, 'localhost', 9399);
//     }

//     return dc;
// }

export const appConfig: ApplicationConfig = {
    providers: [
        ScreenTrackingService,
        UserTrackingService,
        UserService,
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideHttpClient(withFetch()),
        provideRouter(routes),
        provideStore([UserState]),
        provideFirebaseApp(() => initializeApp(environment.firebase)),
        provideFirestore(() => {
            const firestore = getFirestore();
            // const isLocal = typeof window !== "undefined" && window.location.hostname === "localhost";

            // if (!environment.production && typeof window !== "undefined" && isLocal ) {
            //     connectFirestoreEmulator(firestore, 'localhost', 8080);
            // }

            return firestore;
        }),
        provideAuth(() => getAuth()),
        provideAnalytics(() => getAnalytics()),
        provideAI(() => getAI(getApp(), { backend: new GoogleAIBackend() })),
    ]
};
