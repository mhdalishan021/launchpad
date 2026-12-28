import { Component, input, output } from '@angular/core';
import { Shortcut } from '../../core/models';
import { ShortcutTile, TileMenuEvent } from '../../shared/shortcut-tile/shortcut-tile';

/** Responsive grid of shortcut tiles plus the dashed Add tile. */
@Component({
  selector: 'app-shortcut-grid',
  imports: [ShortcutTile],
  templateUrl: './shortcut-grid.html',
  styleUrl: './shortcut-grid.css',
})
export class ShortcutGrid {
  readonly shortcuts = input.required<Shortcut[]>();
  readonly menuRequested = output<TileMenuEvent>();
  readonly addShortcut = output<void>();
}
