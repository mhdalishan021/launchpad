import {
  AfterViewInit,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Dialog } from '../dialog/dialog';

/** Create a category: name input with validation, in-app (no native prompt). */
@Component({
  selector: 'app-category-dialog',
  imports: [FormsModule, Dialog],
  templateUrl: './category-dialog.html',
  styleUrls: ['../dialog/dialog-form.css', './category-dialog.css'],
})
export class CategoryDialog implements AfterViewInit {
  /** Existing category names, for duplicate checking. */
  readonly existingNames = input<string[]>([]);
  readonly created = output<string>();
  readonly cancelled = output<void>();

  protected readonly name = signal('');
  protected readonly submitted = signal(false);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  protected readonly error = computed(() => {
    const name = this.name().trim();
    if (!name) return this.submitted() ? 'Give the category a name.' : '';
    const duplicate =
      name.toLowerCase() === 'all' ||
      this.existingNames().some((n) => n.trim().toLowerCase() === name.toLowerCase());
    return duplicate ? 'A category with this name already exists.' : '';
  });

  ngAfterViewInit(): void {
    this.nameInput()?.nativeElement.focus();
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.error()) return;
    this.created.emit(this.name().trim());
  }
}
