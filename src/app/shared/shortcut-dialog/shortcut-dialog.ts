import {
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category, Shortcut, ShortcutInput } from '../../core/models';
import { faviconUrl, isValidUrl, suggestNameFromUrl } from '../../core/url-utils';
import { Dialog } from '../dialog/dialog';

/** Add / edit a shortcut: URL first, name auto-suggested from it (editable). */
@Component({
  selector: 'app-shortcut-dialog',
  imports: [FormsModule, Dialog],
  templateUrl: './shortcut-dialog.html',
  styleUrls: ['../dialog/dialog-form.css', './shortcut-dialog.css'],
})
export class ShortcutDialog {
  readonly categories = input.required<Category[]>();
  /** Shortcut being edited, or null when adding. */
  readonly editing = input<Shortcut | null>(null);
  readonly defaultCategoryId = input<string>('');
  readonly saved = output<ShortcutInput>();
  readonly cancelled = output<void>();

  protected readonly name = signal('');
  protected readonly url = signal('');
  protected readonly categoryIds = signal<string[]>([]);
  protected readonly iconFailed = signal(false);
  protected readonly submitted = signal(false);
  /**
   * True once the user has typed their own name (or in edit mode, where the
   * existing name counts as theirs). While false, the name field follows
   * the URL suggestion; clearing the name hands control back to auto-fill.
   */
  private readonly nameEditedByUser = signal(false);
  private readonly urlInput = viewChild<ElementRef<HTMLInputElement>>('urlInput');

  protected readonly title = computed(() => (this.editing() ? 'Edit shortcut' : 'Add shortcut'));
  protected readonly previewIcon = computed(() =>
    isValidUrl(this.url()) ? faviconUrl(this.url()) : '',
  );
  protected readonly nameError = computed(
    () => this.submitted() && !this.name().trim(),
  );
  protected readonly urlError = computed(() => this.submitted() && !isValidUrl(this.url()));

  ngOnInit(): void {
    const editing = this.editing();
    this.name.set(editing?.name ?? '');
    this.nameEditedByUser.set(!!editing?.name);
    this.url.set(editing?.url ?? '');
    this.categoryIds.set(
      editing
        ? [...editing.categoryIds]
        : [this.defaultCategoryId() || this.categories()[0]?.id].filter(
            (id): id is string => !!id,
          ),
    );
  }

  ngAfterViewInit(): void {
    // Add mode is paste-and-go: start in the URL field.
    if (!this.editing()) this.urlInput()?.nativeElement.focus();
  }

  protected onUrlChange(value: string): void {
    this.url.set(value);
    this.iconFailed.set(false);
    if (!this.nameEditedByUser()) {
      this.name.set(suggestNameFromUrl(value));
    }
  }

  protected onNameChange(value: string): void {
    this.name.set(value);
    // A manually typed name is never overwritten; clearing it re-enables
    // auto-fill from the URL.
    this.nameEditedByUser.set(value.trim().length > 0);
  }

  protected toggleCategory(categoryId: string): void {
    this.categoryIds.update((ids) =>
      ids.includes(categoryId) ? ids.filter((id) => id !== categoryId) : [...ids, categoryId],
    );
  }

  protected submit(): void {
    this.submitted.set(true);
    if (!this.name().trim() || !isValidUrl(this.url())) return;
    this.saved.emit({
      name: this.name(),
      url: this.url(),
      categoryIds: this.categoryIds(),
    });
  }
}
