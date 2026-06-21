import { Injectable, OnDestroy } from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class InputService implements OnDestroy {
  private readonly pressedKeys = new Set<string>();
  private readonly subs: Subscription[] = [];

  constructor() {
    this.subs.push(
      fromEvent<KeyboardEvent>(document, 'keydown').subscribe(e => {
        this.pressedKeys.add(e.code);
      }),
      fromEvent<KeyboardEvent>(document, 'keyup').subscribe(e => {
        this.pressedKeys.delete(e.code);
      }),
    );
  }

  isDown(code: string): boolean {
    return this.pressedKeys.has(code);
  }

  /** -1 = up, 0 = none, 1 = down */
  get moveY(): number {
    const up = this.pressedKeys.has('ArrowUp') || this.pressedKeys.has('KeyW');
    const down = this.pressedKeys.has('ArrowDown') || this.pressedKeys.has('KeyS');
    if (up && !down) return -1;
    if (down && !up) return 1;
    return 0;
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
