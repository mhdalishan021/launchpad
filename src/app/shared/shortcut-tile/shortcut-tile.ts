import { Component, computed, input, output, signal } from '@angular/core';
import { Shortcut } from '../../core/models';
import { faviconUrl } from '../../core/url-utils';

export interface TileMenuEvent {
  shortcut: Shortcut;
  x: number;
  y: number;
}

const LONG_PRESS_MS = 500;

/**
 * One shortcut in the grid: logo tile + name.
 * Click/tap opens the URL; right-click or long-press asks the parent
 * to show the context menu.
 */
@Component({
  selector: 'app-shortcut-tile',
  templateUrl: './shortcut-tile.html',
  styleUrl: './shortcut-tile.css',
})
export class ShortcutTile {
  readonly shortcut = input.required<Shortcut>();
  readonly menuRequested = output<TileMenuEvent>();

  protected readonly iconFailed = signal(false);
  protected readonly iconUrl = computed(() => faviconUrl(this.shortcut().url));
  protected readonly initial = computed(
    () => this.shortcut().name.trim().charAt(0).toUpperCase() || '?',
  );

  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private longPressed = false;

  protected onClick(event: MouseEvent): void {
    if (this.longPressed) {
      // The long-press already opened the menu; don't also navigate.
      event.preventDefault();
      this.longPressed = false;
    }
  }

  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.menuRequested.emit({ shortcut: this.shortcut(), x: event.clientX, y: event.clientY });
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    this.longPressed = false;
    this.pressTimer = setTimeout(() => {
      this.longPressed = true;
      this.menuRequested.emit({ shortcut: this.shortcut(), x: event.clientX, y: event.clientY });
    }, LONG_PRESS_MS);
  }

  protected cancelPress(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }
}
