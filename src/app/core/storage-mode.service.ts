import { Injectable, signal } from '@angular/core';

export type StorageMode = 'local' | 'cloud';

const STORAGE_KEY = 'launchpad-mode';

/**
 * Usage mode: where shortcuts are stored.
 *  - 'local' (active in v1): this browser only — private, no account.
 *  - 'cloud' (upcoming): login + cloud storage, sync across devices.
 * Cloud is not functional yet; choosing it is not possible in v1, and
 * the persisted mode therefore stays 'local' until cloud ships.
 */
@Injectable({ providedIn: 'root' })
export class StorageModeService {
  readonly mode = signal<StorageMode>('local');
  /** True until the user has seen/confirmed the mode picker once. */
  readonly needsFirstRunChoice = signal(localStorage.getItem(STORAGE_KEY) === null);

  confirmLocal(): void {
    this.mode.set('local');
    this.needsFirstRunChoice.set(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'local');
    } catch {
      // Non-fatal: picker will simply show again next visit.
    }
  }
}
