import { InjectionToken } from '@angular/core';
import { LaunchpadData } from './models';
import { SEED_DATA } from './seed-data';

/**
 * Storage contract for Launchpad data.
 *
 * Two implementations are planned behind this one interface:
 *  - LocalLaunchpadRepository (v1, active): browser localStorage.
 *  - CloudLaunchpadRepository (upcoming): Express API + login + database.
 * ShortcutService depends only on this interface, so switching modes
 * later means swapping the implementation, not touching components.
 */
export interface LaunchpadRepository {
  load(): LaunchpadData;
  save(data: LaunchpadData): void;
}

/** DI token: components/services depend on the interface, not a concrete class. */
export const LAUNCHPAD_REPOSITORY = new InjectionToken<LaunchpadRepository>('LAUNCHPAD_REPOSITORY');

const STORAGE_KEY = 'launchpad-data-v1';

export class LocalLaunchpadRepository implements LaunchpadRepository {
  load(): LaunchpadData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LaunchpadData;
        if (
          parsed.version === 1 &&
          Array.isArray(parsed.categories) &&
          Array.isArray(parsed.shortcuts)
        ) {
          return parsed;
        }
      }
    } catch {
      // Corrupt/blocked storage: fall through to seed data.
    }
    return structuredClone(SEED_DATA);
  }

  save(data: LaunchpadData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage full/blocked: keep working in-memory for this session.
    }
  }
}
