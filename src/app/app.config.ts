import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, isDevMode } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideStore } from '@ngxs/store';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { ScreenTrackingService, UserTrackingService } from '@angular/fire/analytics';
import { environment } from '../environments/environment';
import { UserState } from './shared/data-access/user/user.state';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { UserService } from './shared/services/user.service';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getStorage, provideStorage } from '@angular/fire/storage';
import { provideServiceWorker } from '@angular/service-worker';
import { SessionPlaysService } from './shared/services/session-plays.service';
import { NotesReturnService } from './log-play/features/log-notes/notes.service';
import { VariantState } from './shared/data-access/variants/variant.state';
import { VariantService } from './shared/services/variant.service';
import { BoardGameService } from './shared/services/board-game.service';
import { provideShareButtonsOptions } from 'ngx-sharebuttons';
import { shareIcons } from 'ngx-sharebuttons/icons';
import { BoardGameState } from './shared/data-access/board-game/board-game.state';
import { GameStatsState } from './plays/data-access/game-stats/game-stats.state';
import { SessionPlayState } from './log-play/data-access/session-play/session-play.state';

export const appConfig: ApplicationConfig = {
    providers: [
        ScreenTrackingService,
        UserTrackingService,
        SessionPlaysService,
        BoardGameService,
        UserService,
        NotesReturnService,
        VariantService,
        provideShareButtonsOptions(
            shareIcons()
        ),
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideHttpClient(withFetch()),
        provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
        provideStore([UserState, VariantState, BoardGameState, GameStatsState, SessionPlayState]),
        provideFirebaseApp(() => initializeApp(environment.firebase)),
        provideFirestore(() => {
            const firestore = getFirestore();
            // const isLocal = typeof window !== "undefined" && window.location.hostname === "localhost";
            // if (!environment.production && typeof window !== "undefined" && isLocal ) {
            //     console.log('environment.production', environment.production);
            //     connectFirestoreEmulator(firestore, 'localhost', 4300);
            // }

            return firestore;
        }),
        provideStorage(() => {
            const storage = getStorage();
            // const isLocal = typeof window !== "undefined" && window.location.hostname === "localhost";
            // if (!environment.production && typeof window !== "undefined" && isLocal ) {
            //     connectStorageEmulator(storage, 'localhost', 9200);
            // }
            return storage;
        }),
        provideAuth(() => getAuth()),
        provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
        }),
        // provideAnalytics(() => getAnalytics()),
    ]
};
