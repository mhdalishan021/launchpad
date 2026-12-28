import { Component, output } from '@angular/core';

/**
 * Usage-mode picker: Local (active) vs Cloud (upcoming, disabled).
 * Shown on first run and reopenable from the header mode button.
 */
@Component({
  selector: 'app-mode-picker',
  templateUrl: './mode-picker.html',
  styleUrl: './mode-picker.css',
})
export class ModePicker {
  readonly useLocal = output<void>();
  readonly closed = output<void>();
}
