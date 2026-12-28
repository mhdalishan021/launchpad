import { inject, Injectable, signal } from '@angular/core';
import {
  LAUNCHPAD_REPOSITORY,
  LaunchpadRepository,
} from './launchpad-repository';
import { Category, LaunchpadData, Shortcut, ShortcutInput } from './models';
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
      categoryId: input.categoryId,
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
            categoryId: input.categoryId,
          }
        : s,
    );
    this.commit({ ...this.data(), shortcuts });
  }

  moveShortcut(id: string, categoryId: string): void {
    const shortcuts = this.shortcuts().map((s) =>
      s.id === id ? { ...s, categoryId } : s,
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
    const category: Category = { id: crypto.randomUUID(), name: name.trim() };
    this.commit({ ...this.data(), categories: [...this.categories(), category] });
    return category;
  }

  // ---- Internals -------------------------------------------------------

  private commit(data: LaunchpadData): void {
    this.data.set(data);
    this.categories.set(data.categories);
    this.shortcuts.set(data.shortcuts);
    this.repository.save(data);
  }
}
