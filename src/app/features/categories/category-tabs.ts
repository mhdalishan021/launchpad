import { Component, effect, ElementRef, inject, input, output } from '@angular/core';
import { Category } from '../../core/models';
import { LongPress, LongPressEvent } from '../../shared/long-press/long-press';

export interface CategoryMenuEvent {
  category: Category;
  x: number;
  y: number;
}

/** Category filter tabs: All + user categories + add button, in one
 *  horizontally scrollable row. The active tab scrolls into view. */
@Component({
  selector: 'app-category-tabs',
  imports: [LongPress],
  templateUrl: './category-tabs.html',
  styleUrl: './category-tabs.css',
})
export class CategoryTabs {
  readonly categories = input.required<Category[]>();
  /** Selected category id, or 'all'. */
  readonly selected = input.required<string>();
  readonly select = output<string>();
  readonly addCategory = output<void>();
  /** Right-click / long-press on a category tab (not All or +). */
  readonly menuRequested = output<CategoryMenuEvent>();

  private readonly host = inject(ElementRef<HTMLElement>);

  protected onLongPress(category: Category, event: LongPressEvent): void {
    this.menuRequested.emit({ category, ...event });
  }

  constructor() {
    effect(() => {
      this.selected();
      this.categories();
      // After the DOM updates, centre the active tab in the scroll row.
      requestAnimationFrame(() => {
        this.host.nativeElement
          .querySelector('.tab.active')
          ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    });
  }
}
