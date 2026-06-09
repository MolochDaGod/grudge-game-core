/**
 * @grudge/game-core — InputManager
 *
 * Unified input layer for keyboard, mouse, and gamepad.
 * Decoupled from any specific controller — just tracks input state.
 */

export interface MouseState {
  down: boolean;
  deltaX: number;
  deltaY: number;
  screenX: number;
  screenY: number;
}

export class InputManager {
  readonly keys: Set<string> = new Set();
  readonly mouse: MouseState = { down: false, deltaX: 0, deltaY: 0, screenX: 0, screenY: 0 };

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: () => void;
  private boundMouseMove: (e: MouseEvent) => void;

  constructor() {
    this.boundKeyDown = (e) => {
      this.keys.add(e.key.toLowerCase());
    };
    this.boundKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };
    this.boundMouseDown = (e) => {
      if (e.button === 0) this.mouse.down = true;
    };
    this.boundMouseUp = () => {
      this.mouse.down = false;
    };
    this.boundMouseMove = (e) => {
      this.mouse.screenX = e.clientX;
      this.mouse.screenY = e.clientY;
      if (this.mouse.down) {
        this.mouse.deltaX += e.movementX;
        this.mouse.deltaY += e.movementY;
      }
    };

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    window.addEventListener('mousemove', this.boundMouseMove);
  }

  /** Check if a key is currently held */
  isDown(key: string): boolean { return this.keys.has(key.toLowerCase()); }

  /** Consume a key press (returns true once, then false until re-pressed) */
  consume(key: string): boolean {
    const k = key.toLowerCase();
    if (this.keys.has(k)) { this.keys.delete(k); return true; }
    return false;
  }

  /** Reset accumulated mouse deltas (call after processing each frame) */
  resetMouseDelta(): void {
    this.mouse.deltaX = 0;
    this.mouse.deltaY = 0;
  }

  /** Remove all event listeners */
  dispose(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);
    window.removeEventListener('mousemove', this.boundMouseMove);
  }
}
