/**
 * @grudge/game-core — CameraController2D
 *
 * Pan/zoom 2D camera for island view, RTS, and top-down modes.
 */
import type { CameraState, CameraConfig } from '../types/index.js';

export class CameraController2D {
  private state: CameraState;
  private config: CameraConfig;
  private targetState: CameraState | null = null;
  private smoothing = 0.1;

  constructor(config: CameraConfig) {
    this.config = { panSpeed: 1, zoomSpeed: 0.1, ...config };
    this.state = { x: config.worldWidth / 2, y: config.worldHeight / 2, zoom: 1 };
  }

  getState(): CameraState { return { ...this.state }; }

  pan(dx: number, dy: number): void {
    this.state.x = this.clampX(this.state.x - dx / this.state.zoom);
    this.state.y = this.clampY(this.state.y - dy / this.state.zoom);
  }

  zoom(delta: number, centerX?: number, centerY?: number): void {
    const oldZoom = this.state.zoom;
    const newZoom = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, this.state.zoom + delta * this.config.zoomSpeed!));
    if (centerX !== undefined && centerY !== undefined) {
      const ratio = newZoom / oldZoom;
      this.state.x = centerX - (centerX - this.state.x) * ratio;
      this.state.y = centerY - (centerY - this.state.y) * ratio;
    }
    this.state.zoom = newZoom;
    this.state.x = this.clampX(this.state.x);
    this.state.y = this.clampY(this.state.y);
  }

  centerOn(x: number, y: number, animate = true): void {
    if (animate) { this.targetState = { x, y, zoom: this.state.zoom }; }
    else { this.state.x = this.clampX(x); this.state.y = this.clampY(y); this.targetState = null; }
  }

  update(): void {
    if (!this.targetState) return;
    const dx = this.targetState.x - this.state.x;
    const dy = this.targetState.y - this.state.y;
    const dz = this.targetState.zoom - this.state.zoom;
    if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(dz) < 0.01) {
      Object.assign(this.state, this.targetState);
      this.targetState = null;
    } else {
      this.state.x += dx * this.smoothing;
      this.state.y += dy * this.smoothing;
      this.state.zoom += dz * this.smoothing;
    }
  }

  screenToWorld(screenX: number, screenY: number, vpW: number, vpH: number) {
    const visW = vpW / this.state.zoom, visH = vpH / this.state.zoom;
    return { x: this.state.x - visW / 2 + (screenX / vpW) * visW, y: this.state.y - visH / 2 + (screenY / vpH) * visH };
  }

  worldToScreen(worldX: number, worldY: number, vpW: number, vpH: number) {
    const visW = vpW / this.state.zoom, visH = vpH / this.state.zoom;
    const sx = ((worldX - (this.state.x - visW / 2)) / visW) * vpW;
    const sy = ((worldY - (this.state.y - visH / 2)) / visH) * vpH;
    return { x: sx, y: sy, visible: sx >= -100 && sx <= vpW + 100 && sy >= -100 && sy <= vpH + 100 };
  }

  getTransformMatrix(vpW: number, vpH: number): DOMMatrix {
    const m = new DOMMatrix();
    m.translateSelf(vpW / 2, vpH / 2);
    m.scaleSelf(this.state.zoom, this.state.zoom);
    m.translateSelf(-this.state.x, -this.state.y);
    return m;
  }

  private clampX(x: number) { const h = (this.config.worldWidth / this.state.zoom) / 2; return Math.max(h, Math.min(this.config.worldWidth - h, x)); }
  private clampY(y: number) { const h = (this.config.worldHeight / this.state.zoom) / 2; return Math.max(h, Math.min(this.config.worldHeight - h, y)); }
}
