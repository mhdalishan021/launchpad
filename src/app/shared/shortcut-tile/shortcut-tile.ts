import { Component, computed, input, output, signal } from '@angular/core';
import { Shortcut } from '../../core/models';
import { faviconUrl } from '../../core/url-utils';
import { LongPress, LongPressEvent } from '../long-press/long-press';

export interface TileMenuEvent {
  shortcut: Shortcut;
  x: number;
  y: number;
}

/**
 * One shortcut in the grid: logo tile + name.
 * Click/tap opens the URL; right-click or long-press (appLongPress) asks
 * the parent to show the context menu.
 */
@Component({
  selector: 'app-shortcut-tile',
  imports: [LongPress],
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

  protected onLongPress(event: LongPressEvent): void {
    this.menuRequested.emit({ shortcut: this.shortcut(), ...event });
  }
}
