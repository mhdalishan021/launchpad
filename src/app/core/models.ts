export interface Category {
  id: string;
  name: string;
}

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  categoryId: string;
  createdAt: number;
}

export interface ShortcutInput {
  name: string;
  url: string;
  categoryId: string;
}

/** Shape persisted by the repository layer. Versioned for future migrations. */
export interface LaunchpadData {
  version: 1;
  categories: Category[];
  shortcuts: Shortcut[];
}
