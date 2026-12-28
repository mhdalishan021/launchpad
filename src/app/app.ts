import { Component, computed, inject, signal } from '@angular/core';
import { Shortcut, ShortcutInput } from './core/models';
import { ShortcutService } from './core/shortcut.service';
import { StorageModeService } from './core/storage-mode.service';
import { ThemeMode, ThemeService } from './core/theme.service';
import { CategoryTabs } from './features/categories/category-tabs';
import { ShortcutGrid } from './features/shortcuts/shortcut-grid';
import { ContextMenu, ContextMenuAction } from './shared/context-menu/context-menu';
import { ModePicker } from './shared/mode-picker/mode-picker';
import { ShortcutDialog } from './shared/shortcut-dialog/shortcut-dialog';
import { TileMenuEvent } from './shared/shortcut-tile/shortcut-tile';

interface MenuState {
  shortcut: Shortcut;
  x: number;
  y: number;
}

/**
 * Root component: header (title, mode, theme), search, category tabs, grid,
 * and the dialog / context-menu / mode-picker overlays.
 * All data lives in ShortcutService; storage mode in StorageModeService.
 */
@Component({
  selector: 'app-root',
  imports: [CategoryTabs, ShortcutGrid, ShortcutDialog, ContextMenu, ModePicker],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(ShortcutService);
  protected readonly theme = inject(ThemeService);
  protected readonly storageMode = inject(StorageModeService);

  protected readonly selectedCategory = signal('all');
  protected readonly search = signal('');
  protected readonly menu = signal<MenuState | null>(null);
  protected readonly dialogOpen = signal(false);
  protected readonly editing = signal<Shortcut | null>(null);
  protected readonly toast = signal('');
  protected readonly modePickerOpen = signal(this.storageMode.needsFirstRunChoice());

  protected readonly visibleShortcuts = computed(() => {
    const category = this.selectedCategory();
    const query = this.search().trim().toLowerCase();
    return this.store
      .shortcuts()
      .filter((s) => category === 'all' || s.categoryIds.includes(category))
      .filter(
        (s) =>
          !query ||
          s.name.toLowerCase().includes(query) ||
          s.url.toLowerCase().includes(query),
      );
  });

  protected readonly dialogDefaultCategory = computed(() =>
    this.selectedCategory() === 'all' ? '' : this.selectedCategory(),
  );

  protected setTheme(mode: ThemeMode): void {
    this.theme.setMode(mode);
  }

  protected confirmLocalMode(): void {
    this.storageMode.confirmLocal();
    this.modePickerOpen.set(false);
  }

  protected openAddDialog(): void {
    this.editing.set(null);
    this.dialogOpen.set(true);
  }

  protected onDialogSaved(input: ShortcutInput): void {
    const editing = this.editing();
    if (editing) {
      this.store.updateShortcut(editing.id, input);
    } else {
      this.store.addShortcut(input);
    }
    this.dialogOpen.set(false);
  }

  protected addCategory(): void {
    const name = window.prompt('New category name');
    if (name?.trim()) {
      const category = this.store.addCategory(name);
      this.selectedCategory.set(category.id);
    }
  }

  protected onMenuRequested(event: TileMenuEvent): void {
    this.menu.set(event);
  }

  protected onMenuAction(action: ContextMenuAction): void {
    const menu = this.menu();
    if (!menu) return;
    const { shortcut } = menu;

    if (action.type === 'toggle-category') {
      this.store.toggleCategory(shortcut.id, action.categoryId);
      // Keep the menu open so several categories can be toggled in one go,
      // refreshing the snapshot so checkmarks update.
      const updated = this.store.shortcuts().find((s) => s.id === shortcut.id);
      if (updated) this.menu.set({ ...menu, shortcut: updated });
      return;
    }
    this.menu.set(null);

    switch (action.type) {
      case 'open':
        window.open(shortcut.url, '_blank', 'noopener');
        break;
      case 'edit':
        this.editing.set(shortcut);
        this.dialogOpen.set(true);
        break;
      case 'copy-url':
        void navigator.clipboard
          ?.writeText(shortcut.url)
          .then(() => this.showToast('URL copied'));
        break;
      case 'delete':
        if (window.confirm(`Delete "${shortcut.name}"?`)) {
          this.store.deleteShortcut(shortcut.id);
        }
        break;
    }
  }

  private showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2000);
  }
}
