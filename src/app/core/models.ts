export interface Category {
  id: string;
  name: string;
}

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  /** A shortcut can belong to several categories (e.g. Office + Favourites). */
  categoryIds: string[];
  createdAt: number;
}

export interface ShortcutInput {
  name: string;
  url: string;
  categoryIds: string[];
}

/** Shape persisted by the repository layer. Versioned for future migrations. */
export interface LaunchpadData {
  version: 2;
  categories: Category[];
  shortcuts: Shortcut[];
}
