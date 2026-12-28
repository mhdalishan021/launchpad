import { Component, computed, inject, signal } from '@angular/core';
import { Category, Shortcut, ShortcutInput } from './core/models';
import { ShortcutService } from './core/shortcut.service';
import { StorageModeService } from './core/storage-mode.service';
import { ThemeMode, ThemeService } from './core/theme.service';
import { CategoryMenuEvent, CategoryTabs } from './features/categories/category-tabs';
import { ShortcutGrid } from './features/shortcuts/shortcut-grid';
import { CategoryDialog } from './shared/category-dialog/category-dialog';
import { ConfirmDialog } from './shared/confirm-dialog/confirm-dialog';
import { ContextMenu, ContextMenuAction } from './shared/context-menu/context-menu';
import { ModePicker } from './shared/mode-picker/mode-picker';
import { ShortcutDialog } from './shared/shortcut-dialog/shortcut-dialog';
import { TileMenuEvent } from './shared/shortcut-tile/shortcut-tile';

interface MenuState {
  shortcut: Shortcut;
  x: number;
  y: number;
}

interface CategoryMenuState {
  category: Category;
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
  imports: [
    CategoryTabs,
    ShortcutGrid,
    ShortcutDialog,
    CategoryDialog,
    ConfirmDialog,
    ContextMenu,
    ModePicker,
  ],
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
  protected readonly categoryDialogOpen = signal(false);
  protected readonly deleteTarget = signal<Shortcut | null>(null);
  protected readonly categoryMenu = signal<CategoryMenuState | null>(null);
  protected readonly renamingCategory = signal<Category | null>(null);
  protected readonly deleteCategoryTarget = signal<Category | null>(null);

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

  protected readonly deleteMessage = computed(() => {
    const target = this.deleteTarget();
    return target ? `Delete "${target.name}"? This cannot be undone.` : '';
  });

  protected readonly categoryNames = computed(() =>
    this.store.categories().map((c) => c.name),
  );

  /** Names for rename duplicate-checking, excluding the category itself. */
  protected readonly renameCategoryNames = computed(() =>
    this.store
      .categories()
      .filter((c) => c.id !== this.renamingCategory()?.id)
      .map((c) => c.name),
  );

  protected readonly deleteCategoryMessage = computed(() => {
    const target = this.deleteCategoryTarget();
    return target
      ? `Delete the category "${target.name}"? Shortcuts in it are not deleted — they keep their other categories, or show under All only.`
      : '';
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
    this.categoryDialogOpen.set(true);
  }

  protected onCategoryCreated(name: string): void {
    const category = this.store.addCategory(name);
    this.categoryDialogOpen.set(false);
    this.selectedCategory.set(category.id);
  }

  protected onCategoryRenamed(name: string): void {
    const target = this.renamingCategory();
    if (target) this.store.renameCategory(target.id, name);
    this.renamingCategory.set(null);
  }

  protected onCategoryMenuRequested(event: CategoryMenuEvent): void {
    this.categoryMenu.set(event);
  }

  protected onCategoryMenuAction(action: ContextMenuAction): void {
    const menu = this.categoryMenu();
    this.categoryMenu.set(null);
    if (!menu) return;
    if (action.type === 'rename-category') {
      this.renamingCategory.set(menu.category);
    } else if (action.type === 'delete-category') {
      this.deleteCategoryTarget.set(menu.category);
    }
  }

  protected confirmDeleteCategory(): void {
    const target = this.deleteCategoryTarget();
    if (target) {
      this.store.deleteCategory(target.id);
      if (this.selectedCategory() === target.id) {
        this.selectedCategory.set('all');
      }
    }
    this.deleteCategoryTarget.set(null);
  }

  protected confirmDelete(): void {
    const target = this.deleteTarget();
    if (target) this.store.deleteShortcut(target.id);
    this.deleteTarget.set(null);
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
        this.deleteTarget.set(shortcut);
        break;
    }
  }

  private showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2000);
  }
}
