import {
  AfterViewInit,
  Component,
  OnInit,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAX_CATEGORY_NAME_LENGTH } from '../../core/models';
import { Dialog } from '../dialog/dialog';

/** Create or rename a category: name input with validation, in-app. */
@Component({
  selector: 'app-category-dialog',
  imports: [FormsModule, Dialog],
  templateUrl: './category-dialog.html',
  styleUrls: ['../dialog/dialog-form.css', './category-dialog.css'],
})
export class CategoryDialog implements OnInit, AfterViewInit {
  /** Existing category names, for duplicate checking (exclude the category
   *  being renamed, so keeping the same name is allowed). */
  readonly existingNames = input<string[]>([]);
  /** Prefilled name when renaming; empty when creating. */
  readonly initialName = input('');
  readonly saved = output<string>();
  readonly cancelled = output<void>();

  protected readonly maxLength = MAX_CATEGORY_NAME_LENGTH;
  protected readonly name = signal('');
  protected readonly isRename = computed(() => this.initialName() !== '');
  protected readonly submitted = signal(false);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  protected readonly error = computed(() => {
    const name = this.name().trim();
    if (!name) return this.submitted() ? 'Give the category a name.' : '';
    if (name.length > MAX_CATEGORY_NAME_LENGTH)
      return `Keep it to ${MAX_CATEGORY_NAME_LENGTH} characters or fewer.`;
    const duplicate =
      name.toLowerCase() === 'all' ||
      this.existingNames().some((n) => n.trim().toLowerCase() === name.toLowerCase());
    return duplicate ? 'A category with this name already exists.' : '';
  });

  ngOnInit(): void {
    this.name.set(this.initialName());
  }

  ngAfterViewInit(): void {
    const input = this.nameInput()?.nativeElement;
    input?.focus();
    input?.select();
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.error()) return;
    this.saved.emit(this.name().trim());
  }
}
