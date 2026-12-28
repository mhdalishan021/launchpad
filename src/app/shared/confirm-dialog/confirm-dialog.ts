import { Component, input, output } from '@angular/core';
import { Dialog } from '../dialog/dialog';

/** In-app confirmation (replaces native confirm()). */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Dialog],
  templateUrl: './confirm-dialog.html',
  styleUrls: ['../dialog/dialog-form.css', './confirm-dialog.css'],
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Delete');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
