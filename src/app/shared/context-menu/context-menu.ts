import { Component, computed, input, output } from '@angular/core';
import { Category, Shortcut } from '../../core/models';

export type ContextMenuAction =
  | { type: 'open' }
  | { type: 'edit' }
  | { type: 'toggle-category'; categoryId: string }
  | { type: 'copy-url' }
  | { type: 'delete' }
  | { type: 'rename-category' }
  | { type: 'delete-category' };

const MENU_WIDTH = 220;

/**
 * Right-click / long-press menu. Two modes sharing one shell (backdrop,
 * positioning, styling): a shortcut menu (open/edit/categories/delete)
 * or a category menu (rename/delete).
 */
@Component({
  selector: 'app-context-menu',
  templateUrl: './context-menu.html',
  styleUrl: './context-menu.css',
})
export class ContextMenu {
  readonly shortcut = input<Shortcut | null>(null);
  readonly category = input<Category | null>(null);
  readonly categories = input<Category[]>([]);
  readonly x = input.required<number>();
  readonly y = input.required<number>();
  readonly action = output<ContextMenuAction>();
  readonly closed = output<void>();

  protected readonly title = computed(
    () => this.shortcut()?.name ?? this.category()?.name ?? '',
  );

  /** Keep the menu inside the viewport. */
  protected readonly left = computed(() =>
    Math.max(8, Math.min(this.x(), window.innerWidth - MENU_WIDTH - 8)),
  );
  protected readonly top = computed(() => {
    const height = this.category() ? 170 : 320;
    return Math.max(8, Math.min(this.y(), window.innerHeight - height - 8));
  });
}
