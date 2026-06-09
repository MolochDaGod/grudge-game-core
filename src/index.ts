/**
 * @grudge/game-core — Shared game package for Grudge Studio
 *
 * Subpath imports:
 *   @grudge/game-core/controllers — CharacterController3D, CameraController2D, InputManager
 *   @grudge/game-core/animation   — AnimationController, AnimationManager, modelLoader
 *   @grudge/game-core/data        — modelManifest, weaponTypes, assetConfig
 *   @grudge/game-core/ui          — GameHUD, Hotbar, HealthBar
 *   @grudge/game-core/types       — All shared interfaces and types
 */
export * from './types/index.js';
export * from './data/index.js';
export * from './animation/index.js';
export * from './controllers/index.js';
export * from './ui/index.js';
