/**
 * @grudge/game-core — AnimationManager
 *
 * Thin wrapper over AnimationController for state-driven animation playback.
 */
import * as THREE from 'three';
import { AnimationController, loadAnimationClip } from './modelLoader.js';
import type { AnimState } from '../types/index.js';

export class AnimationManager {
  private controller: AnimationController;

  constructor(public model: THREE.Object3D) {
    const mixer = new THREE.AnimationMixer(model);
    this.controller = new AnimationController(mixer, model);
  }

  async loadAnimations(animPaths: Partial<Record<AnimState, string>>): Promise<void> {
    const entries = Object.entries(animPaths) as [AnimState, string][];
    await Promise.all(
      entries.map(async ([state, path]) => {
        const clip = await loadAnimationClip(path);
        if (clip) this.controller.registerClip(state, clip);
      }),
    );
    this.play('idle');
  }

  addClipFromGLTF(state: AnimState, clip: THREE.AnimationClip): void {
    this.controller.registerClip(state, clip);
  }

  play(state: AnimState, opts?: { speed?: number; loop?: boolean }): void {
    this.controller.play(state, { fadeDuration: 0.25, speed: opts?.speed, loop: opts?.loop });
  }

  update(dt: number): void { this.controller.update(dt); }
  get current(): string { return this.controller.currentState; }
  dispose(): void { this.controller.dispose(); }
}
