import { Component, HostListener, input, output } from '@angular/core';

/**
 * Shared modal shell: backdrop, centered panel, Esc/backdrop to close.
 * Every dialog (shortcut, category, confirm) renders inside this so the
 * look and behaviour stay identical everywhere — no native browser dialogs.
 */
@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
})
export class Dialog {
  readonly title = input.required<string>();
  readonly closed = output<void>();

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closed.emit();
  }
}
