/**
 * @grudge/game-core — Model Loader
 *
 * GLTF/GLB loading, Mixamo bone-name remapping, animation clip caching,
 * AnimationController with crossfade blending.
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { resolveModelUrl } from '../data/assetConfig.js';
import type { LoadedModel } from '../types/index.js';

// ── Mixamo bone-name remapping ───────────────────────────────────────────────

const MIXAMO_PREFIXES = [
  'mixamorig10:', 'mixamorig9:', 'mixamorig8:', 'mixamorig7:',
  'mixamorig6:', 'mixamorig5:', 'mixamorig4:', 'mixamorig3:',
  'mixamorig2:', 'mixamorig1:', 'mixamorig:',
];

function stripMixamoPrefix(boneName: string): string {
  for (const prefix of MIXAMO_PREFIXES) {
    if (boneName.startsWith(prefix)) return boneName.slice(prefix.length);
  }
  return boneName;
}

function remapClipBoneNames(clip: THREE.AnimationClip): THREE.AnimationClip {
  for (const track of clip.tracks) {
    const dotIdx = track.name.indexOf('.');
    if (dotIdx === -1) continue;
    const boneName = track.name.substring(0, dotIdx);
    const property = track.name.substring(dotIdx);
    const stripped = stripMixamoPrefix(boneName);
    if (stripped !== boneName) track.name = stripped + property;
  }
  return clip;
}

// ── Cache & Loader setup ────────────────────────────────────────────────────

const gltfCache = new Map<string, GLTF>();
const clipCache = new Map<string, THREE.AnimationClip>();
const loader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
loader.setDRACOLoader(dracoLoader);

// ── Load a full GLTF model ──────────────────────────────────────────────────

export async function loadCharacterModel(path: string): Promise<LoadedModel> {
  const url = resolveModelUrl(path);
  let gltf = gltfCache.get(url);

  if (!gltf) {
    gltf = await new Promise<GLTF>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });
    gltfCache.set(url, gltf);
  }

  const scene = (SkeletonUtils as any).clone(gltf.scene) as THREE.Group;

  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      const mesh = child as THREE.Mesh;
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(m => m.clone());
        } else {
          mesh.material = mesh.material.clone();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if ((mat as THREE.MeshStandardMaterial).metalness !== undefined) {
            (mat as THREE.MeshStandardMaterial).metalness = Math.min(
              (mat as THREE.MeshStandardMaterial).metalness, 0.6,
            );
          }
        });
      }
    }
  });

  const mixer = new THREE.AnimationMixer(scene);
  const actions = new Map<string, THREE.AnimationAction>();
  const clonedClips: THREE.AnimationClip[] = [];

  for (const clip of gltf.animations) {
    const cloned = clip.clone();
    remapClipBoneNames(cloned);
    clonedClips.push(cloned);
    const action = mixer.clipAction(cloned, scene);
    actions.set(cloned.name, action);
  }

  return { scene, clips: clonedClips, mixer, actions };
}

// ── Load a standalone animation clip ────────────────────────────────────────

export async function loadAnimationClip(path: string): Promise<THREE.AnimationClip | null> {
  const url = resolveModelUrl(path);
  const cached = clipCache.get(url);
  if (cached) return cached;

  try {
    const gltf = await new Promise<GLTF>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });
    if (gltf.animations.length === 0) return null;
    const clip = remapClipBoneNames(gltf.animations[0]);
    clipCache.set(url, clip);
    return clip;
  } catch (err) {
    console.warn(`Failed to load animation: ${path}`, err);
    return null;
  }
}

// ── fadeToAction — smooth crossfade blending ────────────────────────────────

export function fadeToAction(
  currentAction: THREE.AnimationAction | null,
  nextAction: THREE.AnimationAction,
  duration: number = 0.15,
  loop: boolean = true,
  speed: number = 1,
): THREE.AnimationAction {
  nextAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  nextAction.clampWhenFinished = !loop;
  nextAction.timeScale = speed;

  if (currentAction && currentAction !== nextAction) {
    if (duration > 0) {
      nextAction.reset().play();
      currentAction.crossFadeTo(nextAction, duration, true);
    } else {
      currentAction.stop();
      nextAction.reset().play();
    }
  } else {
    nextAction.reset().play();
  }
  return nextAction;
}

// ── AnimationController — manages animation state for one character ──────────

export function applyAnimationToMixer(
  mixer: THREE.AnimationMixer,
  root: THREE.Object3D,
  clip: THREE.AnimationClip,
  name: string,
): THREE.AnimationAction {
  clip.name = name;
  return mixer.clipAction(clip, root);
}

export class AnimationController {
  mixer: THREE.AnimationMixer;
  root: THREE.Object3D;
  actions: Map<string, THREE.AnimationAction> = new Map();
  currentAction: THREE.AnimationAction | null = null;
  currentState: string = '';
  private onFinishCallback: (() => void) | null = null;

  constructor(mixer: THREE.AnimationMixer, root: THREE.Object3D) {
    this.mixer = mixer;
    this.root = root;
    this.mixer.addEventListener('finished', () => { this.onFinishCallback?.(); });
  }

  registerClip(name: string, clip: THREE.AnimationClip): void {
    const action = applyAnimationToMixer(this.mixer, this.root, clip, name);
    this.actions.set(name, action);
  }

  play(stateName: string, opts?: { fadeDuration?: number; speed?: number; loop?: boolean; onFinish?: () => void }): boolean {
    const action = this.actions.get(stateName);
    if (!action) return false;
    if (this.currentState === stateName && this.currentAction?.isRunning()) return true;

    const loop = opts?.loop ?? true;
    const speed = opts?.speed ?? 1;
    const fadeDuration = opts?.fadeDuration ?? 0.15;

    this.onFinishCallback = opts?.onFinish ?? null;
    this.currentAction = fadeToAction(this.currentAction, action, fadeDuration, loop, speed);
    this.currentState = stateName;
    return true;
  }

  stop(): void { this.mixer.stopAllAction(); this.currentAction = null; this.currentState = ''; }
  update(dt: number): void { this.mixer.update(dt); }
  isFinished(): boolean { return !this.currentAction || !this.currentAction.isRunning(); }
  dispose(): void { this.stop(); this.actions.clear(); }
}

// ── Preload utility ─────────────────────────────────────────────────────────

export async function preloadAnimations(
  controller: AnimationController,
  animMap: Record<string, string>,
): Promise<void> {
  const entries = Object.entries(animMap);
  const results = await Promise.allSettled(
    entries.map(([name, path]) => loadAnimationClip(path).then((clip) => ({ name, clip }))),
  );
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.clip) {
      controller.registerClip(result.value.name, result.value.clip);
    }
  }
}

// ── Cache management ────────────────────────────────────────────────────────

export function clearModelCache(): void { gltfCache.clear(); clipCache.clear(); }
export function getModelCacheSize(): number { return gltfCache.size + clipCache.size; }
