import { Injectable, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'system' | 'dark';

const STORAGE_KEY = 'launchpad-theme';

/** Light / system / dark theme, applied as `data-theme` on <html>. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly mode = signal<ThemeMode>(this.load());
  private readonly systemDark = signal(
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  constructor() {
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', (e) => this.systemDark.set(e.matches));

    effect(() => {
      const mode = this.mode();
      const dark = mode === 'dark' || (mode === 'system' && this.systemDark());
      document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Non-fatal: theme just won't persist.
      }
    });
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  private load(): ThemeMode {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  }
}
