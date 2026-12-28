import { Component, computed, input, output } from '@angular/core';
import { Category, Shortcut } from '../../core/models';

export type ContextMenuAction =
  | { type: 'open' }
  | { type: 'edit' }
  | { type: 'toggle-category'; categoryId: string }
  | { type: 'copy-url' }
  | { type: 'delete' };

const MENU_WIDTH = 220;
const MENU_HEIGHT = 320;

/** Right-click / long-press menu for one shortcut. */
@Component({
  selector: 'app-context-menu',
  templateUrl: './context-menu.html',
  styleUrl: './context-menu.css',
})
export class ContextMenu {
  readonly shortcut = input.required<Shortcut>();
  readonly categories = input.required<Category[]>();
  readonly x = input.required<number>();
  readonly y = input.required<number>();
  readonly action = output<ContextMenuAction>();
  readonly closed = output<void>();

  /** Keep the menu inside the viewport. */
  protected readonly left = computed(() =>
    Math.max(8, Math.min(this.x(), window.innerWidth - MENU_WIDTH - 8)),
  );
  protected readonly top = computed(() =>
    Math.max(8, Math.min(this.y(), window.innerHeight - MENU_HEIGHT - 8)),
  );
}
