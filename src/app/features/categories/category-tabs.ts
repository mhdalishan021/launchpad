import { Component, effect, ElementRef, inject, input, output } from '@angular/core';
import { Category } from '../../core/models';

/** Category filter tabs: All + user categories + add button, in one
 *  horizontally scrollable row. The active tab scrolls into view. */
@Component({
  selector: 'app-category-tabs',
  templateUrl: './category-tabs.html',
  styleUrl: './category-tabs.css',
})
export class CategoryTabs {
  readonly categories = input.required<Category[]>();
  /** Selected category id, or 'all'. */
  readonly selected = input.required<string>();
  readonly select = output<string>();
  readonly addCategory = output<void>();

  private readonly host = inject(ElementRef<HTMLElement>);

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
