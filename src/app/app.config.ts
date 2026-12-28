import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  LAUNCHPAD_REPOSITORY,
  LocalLaunchpadRepository,
} from './core/launchpad-repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Storage mode wiring: Local now; Cloud swaps this one provider later.
    { provide: LAUNCHPAD_REPOSITORY, useClass: LocalLaunchpadRepository },
    
  ]
};
