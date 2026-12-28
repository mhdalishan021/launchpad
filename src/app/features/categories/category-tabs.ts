import { Component, input, output } from '@angular/core';
import { Category } from '../../core/models';

/** Category filter tabs: All + user categories + add button. */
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
}
