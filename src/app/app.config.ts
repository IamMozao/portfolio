import { type ApplicationConfig, ErrorHandler, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideServiceWorker, type SwRegistrationOptions } from '@angular/service-worker';
import { IdeErrorHandler } from '@core/errors/ide-error-handler';
import { PageTitleStrategy } from '@core/seo/page-title.strategy';
import { provideWorkbench } from '@core/workbench/provide-workbench';
import { providePortfolioData } from '@data/portfolio.repository';
import { provideTerminal } from '@terminal/provide-terminal';
import { routes } from './app.routes';

const serviceWorkerOptions: Partial<SwRegistrationOptions> = {
  enabled: !isDevMode(),
  registrationStrategy: 'registerWhenStable:30000',
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: IdeErrorHandler },
    provideRouter(routes, withComponentInputBinding(), withViewTransitions({ skipInitialTransition: true })),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    provideClientHydration(withEventReplay()),
    provideServiceWorker('ngsw-worker.js', serviceWorkerOptions),
    providePortfolioData(),
    provideTerminal(),
    provideWorkbench(),
  ],
};
