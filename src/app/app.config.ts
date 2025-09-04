import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { withNgxsFormPlugin } from '@ngxs/form-plugin';
import { provideStore } from '@ngxs/store';
import { getApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getAnalytics, provideAnalytics, ScreenTrackingService, UserTrackingService } from '@angular/fire/analytics';
import { environment } from '../environments/environment';
import { UserState } from './shared/data-access/user/user.state';
import { connectDataConnectEmulator, getDataConnect, provideDataConnect } from '@angular/fire/data-connect';
import { connectorConfig } from '@dataconnect/generated';
import { getAI, GoogleAIBackend } from '@angular/fire/vertexai';
import { provideAI } from '@angular/fire/ai';
import { provideHttpClient, withFetch } from '@angular/common/http';

export function dataConnectFactory() {
    const app = getApp();
    const dc = getDataConnect(app, connectorConfig);

    if (environment.useEmulators) {
        // connectDataConnectEmulator(dc, 'localhost', 9399);
    }

    return dc;
}

export const appConfig: ApplicationConfig = {
  providers: [
      ScreenTrackingService,
      UserTrackingService,
      provideBrowserGlobalErrorListeners(),
      provideZonelessChangeDetection(),
      provideHttpClient(withFetch()),
      provideRouter(routes),
      provideStore([UserState],withNgxsFormPlugin()),
      provideFirebaseApp(() => initializeApp(environment.firebase)),
      provideAuth(() => getAuth()),
      provideAnalytics(() => getAnalytics()),
      provideDataConnect(dataConnectFactory),
      provideAI(() => getAI(getApp(), { backend: new GoogleAIBackend() })),
  ]
};
