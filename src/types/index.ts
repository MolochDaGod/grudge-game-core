/**
 * @grudge/game-core — Shared Types
 */
import type * as THREE from 'three';

// ── Character Controller ─────────────────────────────────────────────────────

export type ControlMode = 'harvest' | 'combat' | 'build';

/** Per-mode configuration for camera, hotbar, and cursor behavior */
export interface ModeConfig {
  /** Camera offset from player (build mode is higher/more top-down) */
  cameraOffset: { x: number; y: number; z: number };
  /** Movement speed multiplier (build mode is slower) */
  speedMultiplier: number;
  /** Cursor style hint for the renderer */
  cursor: 'default' | 'crosshair' | 'cell';
  /** Color accent for the mode indicator */
  color: string;
  /** Icon label for the mode indicator */
  icon: string;
  /** Display label */
  label: string;
}

/** Cycle order for Tab key */
export const MODE_CYCLE: ControlMode[] = ['harvest', 'combat', 'build'];

/** Default config per mode */
export const MODE_CONFIGS: Record<ControlMode, ModeConfig> = {
  combat:  { cameraOffset: { x: 0, y: 15, z: 25 }, speedMultiplier: 1.0, cursor: 'crosshair', color: '#ef4444', icon: '⚔', label: 'Combat' },
  harvest: { cameraOffset: { x: 0, y: 15, z: 25 }, speedMultiplier: 1.0, cursor: 'default',   color: '#22c55e', icon: '🌿', label: 'Harvest' },
  build:   { cameraOffset: { x: 0, y: 30, z: 35 }, speedMultiplier: 0.6, cursor: 'cell',      color: '#3b82f6', icon: '🔨', label: 'Build' },
};

export type MovementState =
  | 'ground'
  | 'falling'
  | 'jumping'
  | 'swimming_surface'
  | 'swimming_underwater'
  | 'climbing';

export interface PhysicsConfig {
  gravity: number;
  jumpForce: number;
  doubleJump: boolean;
  waterLevel: number;
  characterHeight: number;
  fallDamageThreshold: number;
  fallDamageScale: number;
  swimStaminaDrain: number;
  climbStaminaDrain: number;
  maxOxygen: number;
  drownDamage: number;
  climbableMaxNormalY: number;
}

export interface PhysicsCallbacks {
  onFallDamage?: (damage: number) => void;
  onStaminaDrain?: (amount: number) => void;
  onDrownDamage?: (damage: number) => void;
  onMovementStateChange?: (prev: MovementState, next: MovementState) => void;
  onOxygenChange?: (oxygen: number, max: number) => void;
  onModeChange?: (prev: ControlMode, next: ControlMode) => void;
}

/**
 * Terrain height function injected into CharacterController3D.
 * Returns the terrain Y height at (x, z), or null if no terrain exists there.
 */
export type TerrainHeightFn = (x: number, z: number) => number | null;

export interface CharacterController3DConfig {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Injected terrain height lookup — decouples from specific terrain implementations */
  getTerrainHeight: TerrainHeightFn;
  modelPath?: string;
  startPosition?: THREE.Vector3;
  physics?: Partial<PhysicsConfig>;
  callbacks?: PhysicsCallbacks;
}

// ── Animation ────────────────────────────────────────────────────────────────

export type AnimState =
  | 'idle' | 'idle_alt'
  | 'walk' | 'run' | 'run_stop'
  | 'harvest' | 'attack' | 'death'
  | 'falling' | 'fall_roll' | 'hard_landing' | 'jump'
  | 'climb_top'
  | 'enter_cover' | 'exit_cover' | 'cover_sneak_l' | 'cover_sneak_r'
  | 'crouch_sneak_l' | 'crouch_sneak_r'
  | 'swim_surface' | 'swim_underwater';

export type AnimState3D =
  | 'idle' | 'run' | 'walk'
  | 'attack1' | 'attack2' | 'attack3'
  | 'block' | 'blockIdle' | 'death' | 'jump' | 'kick'
  | 'slash1' | 'slash2' | 'cast' | 'impact'
  | 'crouch' | 'dodge' | 'draw' | 'special';

export interface AnimationDef {
  file: string;
  loop: boolean;
  speed?: number;
}

// ── Model Manifest ───────────────────────────────────────────────────────────

export type WeaponType =
  | 'sword' | 'axe' | 'dagger' | 'hammer1h' | 'mace'
  | 'greatsword' | 'greataxe' | 'hammer2h' | 'spear'
  | 'bow' | 'crossbow' | 'gun'
  | 'fire-staff' | 'frost-staff' | 'nature-staff' | 'holy-staff' | 'arcane-staff' | 'lightning-staff'
  | 'fire-tome' | 'frost-tome' | 'nature-tome' | 'holy-tome' | 'arcane-tome' | 'lightning-tome'
  | 'sword-shield' | 'longbow' | 'magic' | 'unarmed';

export type AnimCategory = 'sword-shield' | 'greatsword' | 'longbow' | 'magic';

export type SkeletonType = 'mixamo-24' | 'mixamo-62' | 'kaykit-41' | 'custom' | 'static';

export interface ModelUnit {
  id: string;
  name: string;
  modelPath: string;
  scale: number;
  weaponType: WeaponType;
  skeleton: SkeletonType;
  jointCount: number;
  animOverrides?: Partial<Record<AnimState3D, AnimationDef>>;
}

// ── Camera ───────────────────────────────────────────────────────────────────

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface CameraConfig {
  worldWidth: number;
  worldHeight: number;
  minZoom: number;
  maxZoom: number;
  panSpeed?: number;
  zoomSpeed?: number;
}

// ── Loaded Model ─────────────────────────────────────────────────────────────

export interface LoadedModel {
  scene: THREE.Group;
  clips: THREE.AnimationClip[];
  mixer: THREE.AnimationMixer;
  actions: Map<string, THREE.AnimationAction>;
}

// ── UI ───────────────────────────────────────────────────────────────────────

export interface HotbarSlot {
  slot: number;
  key: string;
  label: string;
  color: string;
  icon?: string;
  cooldown?: number;
}

export interface GameHUDProps {
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  characterName: string;
  heroClass: string;
  level: number;
  controlMode: ControlMode;
  sectorId: string | null;
  sectorBiome?: string;
  playerCount: number;
  enemyCount: number;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  /** Override per-mode hotbar slots (defaults used if omitted) */
  hotbarOverrides?: Partial<Record<ControlMode, HotbarSlot[]>>;
  onSendChat?: (text: string) => void;
  onDisconnect?: () => void;
  onHotbarSlot?: (slot: number) => void;
  onModeChange?: (mode: ControlMode) => void;
}
