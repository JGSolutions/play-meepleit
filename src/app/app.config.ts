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
import { getAI, provideVertexAI } from '@angular/fire/vertexai';

export function dataConnectFactory() {
    const app = getApp(); // Firebase app initialized via provideFirebaseApp
    const dc = getDataConnect(app, connectorConfig);

    if (environment.useEmulators) {
        // connectDataConnectEmulator(dc, 'localhost', 9399);
    }

    return dc;
}

export const appConfig: ApplicationConfig = {
  providers: [
      provideBrowserGlobalErrorListeners(),
      provideZonelessChangeDetection(),
      provideRouter(routes), provideStore([UserState],withNgxsFormPlugin()),
      provideFirebaseApp(() => initializeApp(environment.firebase)),
      provideAuth(() => getAuth()),
      provideAnalytics(() => getAnalytics()),
      ScreenTrackingService,
      UserTrackingService,
      provideDataConnect(dataConnectFactory),
      provideVertexAI(() => getAI()),
  ]
};
