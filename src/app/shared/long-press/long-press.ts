import { Directive, HostListener, output } from '@angular/core';

export interface LongPressEvent {
  x: number;
  y: number;
}

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;

/**
 * Right-click (desktop) / long-press (touch) detection, shared by shortcut
 * tiles and category tabs. Emits the pointer position for the context menu
 * and suppresses the click that follows a long-press.
 */
@Directive({ selector: '[appLongPress]' })
export class LongPress {
  readonly longPress = output<LongPressEvent>();

  private timer: ReturnType<typeof setTimeout> | null = null;
  private longPressed = false;
  private startX = 0;
  private startY = 0;

  @HostListener('contextmenu', ['$event'])
  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.longPress.emit({ x: event.clientX, y: event.clientY });
  }

  @HostListener('pointerdown', ['$event'])
  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    this.longPressed = false;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.timer = setTimeout(() => {
      this.longPressed = true;
      this.longPress.emit({ x: event.clientX, y: event.clientY });
    }, LONG_PRESS_MS);
  }

  @HostListener('pointermove', ['$event'])
  protected onPointerMove(event: PointerEvent): void {
    // Scrolling (e.g. the category row) cancels the long-press.
    if (
      Math.abs(event.clientX - this.startX) > MOVE_TOLERANCE_PX ||
      Math.abs(event.clientY - this.startY) > MOVE_TOLERANCE_PX
    ) {
      this.cancel();
    }
  }

  @HostListener('pointerup')
  @HostListener('pointerleave')
  @HostListener('pointercancel')
  protected cancel(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  @HostListener('click', ['$event'])
  protected onClick(event: MouseEvent): void {
    if (this.longPressed) {
      event.preventDefault();
      event.stopPropagation();
      this.longPressed = false;
    }
  }
}
