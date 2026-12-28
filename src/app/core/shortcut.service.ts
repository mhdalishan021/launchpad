import { inject, Injectable, signal } from '@angular/core';
import {
  LAUNCHPAD_REPOSITORY,
  LaunchpadRepository,
} from './launchpad-repository';
import {
  Category,
  LaunchpadData,
  MAX_CATEGORY_NAME_LENGTH,
  Shortcut,
  ShortcutInput,
} from './models';
import { normalizeUrl } from './url-utils';

/**
 * Single source of truth for categories and shortcuts.
 *
 * Components only talk to this service. Persistence is delegated to a
 * LaunchpadRepository: v1 uses LocalLaunchpadRepository (browser storage);
 * the upcoming Cloud mode will inject a cloud implementation behind the
 * same interface, with no component changes.
 */
@Injectable({ providedIn: 'root' })
export class ShortcutService {
  private readonly repository: LaunchpadRepository = inject(LAUNCHPAD_REPOSITORY);
  private readonly data = signal<LaunchpadData>(this.repository.load());

  readonly categories = signal<Category[]>(this.data().categories);
  readonly shortcuts = signal<Shortcut[]>(this.data().shortcuts);

  // ---- Shortcuts -------------------------------------------------------

  addShortcut(input: ShortcutInput): void {
    const shortcut: Shortcut = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      url: normalizeUrl(input.url),
      categoryIds: [...new Set(input.categoryIds)],
      createdAt: Date.now(),
    };
    this.commit({ ...this.data(), shortcuts: [...this.shortcuts(), shortcut] });
  }

  updateShortcut(id: string, input: ShortcutInput): void {
    const shortcuts = this.shortcuts().map((s) =>
      s.id === id
        ? {
            ...s,
            name: input.name.trim(),
            url: normalizeUrl(input.url),
            categoryIds: [...new Set(input.categoryIds)],
          }
        : s,
    );
    this.commit({ ...this.data(), shortcuts });
  }

  /** Add the category if absent, remove it if present. Zero categories is
   *  allowed: the shortcut then shows under "All" only. */
  toggleCategory(id: string, categoryId: string): void {
    const shortcuts = this.shortcuts().map((s) =>
      s.id === id
        ? {
            ...s,
            categoryIds: s.categoryIds.includes(categoryId)
              ? s.categoryIds.filter((c) => c !== categoryId)
              : [...s.categoryIds, categoryId],
          }
        : s,
    );
    this.commit({ ...this.data(), shortcuts });
  }

  deleteShortcut(id: string): void {
    this.commit({
      ...this.data(),
      shortcuts: this.shortcuts().filter((s) => s.id !== id),
    });
  }

  // ---- Categories ------------------------------------------------------

  addCategory(name: string): Category {
    // Defense in depth: the dialog caps input, the service caps it too.
    const category: Category = {
      id: crypto.randomUUID(),
      name: name.trim().slice(0, MAX_CATEGORY_NAME_LENGTH),
    };
    this.commit({ ...this.data(), categories: [...this.categories(), category] });
    return category;
  }

  renameCategory(id: string, name: string): void {
    const trimmed = name.trim().slice(0, MAX_CATEGORY_NAME_LENGTH);
    if (!trimmed) return;
    this.commit({
      ...this.data(),
      categories: this.categories().map((c) =>
        c.id === id ? { ...c, name: trimmed } : c,
      ),
    });
  }

  deleteCategory(id: string): void {
    this.commit({
      ...this.data(),
      categories: this.categories().filter((c) => c.id !== id),
      shortcuts: this.shortcuts().map((s) => ({
        ...s,
        categoryIds: s.categoryIds.filter((c) => c !== id),
      })),
    });
  }

  // ---- Internals -------------------------------------------------------

  private commit(data: LaunchpadData): void {
    this.data.set(data);
    this.categories.set(data.categories);
    this.shortcuts.set(data.shortcuts);
    this.repository.save(data);
  }
}
