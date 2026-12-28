import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category, Shortcut, ShortcutInput } from '../../core/models';
import { faviconUrl, isValidUrl } from '../../core/url-utils';

/** Add / edit a shortcut: name + URL + category, with live logo preview. */
@Component({
  selector: 'app-shortcut-dialog',
  imports: [FormsModule],
  templateUrl: './shortcut-dialog.html',
  styleUrl: './shortcut-dialog.css',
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
  protected readonly categoryId = signal('');
  protected readonly iconFailed = signal(false);
  protected readonly submitted = signal(false);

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
    this.url.set(editing?.url ?? '');
    this.categoryId.set(
      editing?.categoryId || this.defaultCategoryId() || this.categories()[0]?.id || '',
    );
  }

  protected onUrlChange(value: string): void {
    this.url.set(value);
    this.iconFailed.set(false);
  }

  protected submit(): void {
    this.submitted.set(true);
    if (!this.name().trim() || !isValidUrl(this.url()) || !this.categoryId()) return;
    this.saved.emit({
      name: this.name(),
      url: this.url(),
      categoryId: this.categoryId(),
    });
  }
}
