import { InjectionToken } from '@angular/core';
import { Category, LaunchpadData, Shortcut } from './models';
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
        const parsed: unknown = JSON.parse(raw);
        if (isLaunchpadData(parsed)) return parsed;
        const migrated = migrateV1(parsed);
        if (migrated) {
          this.save(migrated);
          return migrated;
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

function isLaunchpadData(value: unknown): value is LaunchpadData {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<LaunchpadData>;
  return (
    data.version === 2 &&
    Array.isArray(data.categories) &&
    Array.isArray(data.shortcuts) &&
    data.shortcuts.every((s) => Array.isArray(s.categoryIds))
  );
}

/**
 * v1 stored a single `categoryId` per shortcut; v2 stores `categoryIds[]`
 * so one shortcut can live in several categories. Convert in place so
 * existing users keep every shortcut and its category.
 */
function migrateV1(value: unknown): LaunchpadData | null {
  if (typeof value !== 'object' || value === null) return null;
  const data = value as {
    version?: unknown;
    categories?: Category[];
    shortcuts?: Array<Omit<Shortcut, 'categoryIds'> & { categoryId?: string }>;
  };
  if (data.version !== 1 || !Array.isArray(data.categories) || !Array.isArray(data.shortcuts)) {
    return null;
  }
  return {
    version: 2,
    categories: data.categories,
    shortcuts: data.shortcuts.map(({ categoryId, ...shortcut }) => ({
      ...shortcut,
      categoryIds: categoryId ? [categoryId] : [],
    })),
  };
}
