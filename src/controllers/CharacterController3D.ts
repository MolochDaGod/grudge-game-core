/**
 * @grudge/game-core — CharacterController3D
 *
 * WASD character controller with full physics: gravity, jumping (double-jump
 * for warriors), swimming, climbing, fall damage, combat/harvest mode toggle.
 *
 * Terrain is decoupled via an injected height function (TerrainHeightFn).
 */
import * as THREE from 'three';
import { AnimationManager } from '../animation/AnimationManager.js';
import { loadCharacterModel } from '../animation/modelLoader.js';
import { getModelForCharacter, getAnimationSet, resolveModelUrl } from '../data/modelManifest.js';
import type {
  AnimState, ControlMode, MovementState, PhysicsConfig, PhysicsCallbacks,
  CharacterController3DConfig, TerrainHeightFn, LoadedModel,
} from '../types/index.js';
import { MODE_CYCLE, MODE_CONFIGS } from '../types/index.js';

const DEFAULT_PHYSICS: PhysicsConfig = {
  gravity: -30, jumpForce: 12, doubleJump: false,
  waterLevel: -2, characterHeight: 3.2,
  fallDamageThreshold: 18, fallDamageScale: 2.5,
  swimStaminaDrain: 5, climbStaminaDrain: 8,
  maxOxygen: 15, drownDamage: 10, climbableMaxNormalY: 0.35,
};

export class CharacterController3D {
  public model: THREE.Group;
  public animations: AnimationManager | null = null;
  public mode: ControlMode = 'harvest';
  public movementState: MovementState = 'falling';

  public readonly physics: PhysicsConfig;
  private callbacks: PhysicsCallbacks;
  private getTerrainHeight: TerrainHeightFn;

  private verticalVelocity = 0;
  private isGrounded = false;
  private jumpCount = 0;
  private oxygen: number;

  private camera: THREE.PerspectiveCamera;
  private baseMoveSpeed = 30;
  private turnSpeed = 3;
  private velocity = new THREE.Vector3();
  private direction = new THREE.Vector3();
  private cameraOffset = new THREE.Vector3(0, 15, 25);

  private keys: Set<string> = new Set();
  private mouseDown = false;
  private mouseDelta = { x: 0, y: 0 };
  private cameraYaw = 0;
  private cameraPitch = 0.3;

  private wasMoving = false;
  private oneShotTimer = 0;
  private idleVariantTimer = 0;
  private useAltIdle = false;

  private static readonly SPEED_MULT: Record<MovementState, number> = {
    ground: 1.0, falling: 0.85, jumping: 0.85,
    swimming_surface: 0.5, swimming_underwater: 0.35, climbing: 0.25,
  };

  constructor(config: CharacterController3DConfig) {
    this.physics = { ...DEFAULT_PHYSICS, ...config.physics };
    this.callbacks = config.callbacks || {};
    this.oxygen = this.physics.maxOxygen;
    this.camera = config.camera;
    this.getTerrainHeight = config.getTerrainHeight;

    // Placeholder capsule model
    this.model = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.8, 2, 8, 16),
      new THREE.MeshLambertMaterial({ color: 0x4488ff }),
    );
    body.position.y = 1.8;
    body.castShadow = true;
    this.model.add(body);

    const startPos = config.startPosition || new THREE.Vector3(0, 20, 0);
    this.model.position.copy(startPos);
    config.scene.add(this.model);
    this.setupInputListeners();
  }

  // ─── Model loading ────────────────────────────────────────────────────────

  async loadCharacterFromManifest(raceId: string, classId: string): Promise<void> {
    try {
      const modelUnit = getModelForCharacter(raceId, classId);
      const loaded = await loadCharacterModel(modelUnit.modelPath);
      this.applyLoadedModel(loaded, modelUnit.scale);

      const animSet = getAnimationSet(modelUnit.weaponType);
      const animPaths: Partial<Record<AnimState, string>> = {};
      if (animSet.idle) animPaths.idle = resolveModelUrl(animSet.idle.file);
      if (animSet.run) animPaths.walk = resolveModelUrl(animSet.run.file);
      if (animSet.attack1) animPaths.attack = resolveModelUrl(animSet.attack1.file);
      if (animSet.death) animPaths.death = resolveModelUrl(animSet.death.file);

      if (Object.keys(animPaths).length > 0 && this.animations) {
        await this.animations.loadAnimations(animPaths);
      }
    } catch (err) {
      console.warn(`Failed to load character model for ${raceId}/${classId}:`, err);
    }
  }

  async loadModel(path: string): Promise<void> {
    try {
      const loaded = await loadCharacterModel(path);
      this.applyLoadedModel(loaded, 2);
    } catch (err) {
      console.warn('Failed to load character model:', err);
    }
  }

  private applyLoadedModel(loaded: LoadedModel, scale: number): void {
    loaded.scene.scale.setScalar(scale);
    loaded.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) { child.castShadow = true; child.receiveShadow = true; }
    });
    while (this.model.children.length) this.model.remove(this.model.children[0]);
    this.model.add(loaded.scene);

    if (loaded.clips.length > 0) {
      this.animations = new AnimationManager(loaded.scene);
      loaded.clips.forEach((clip) => {
        const name = clip.name.toLowerCase();
        let state: AnimState = 'idle';
        if (name.includes('walk') || name.includes('run forward')) state = 'walk';
        else if (name.includes('run')) state = 'run';
        else if (name.includes('attack') || name.includes('slash')) state = 'attack';
        else if (name.includes('death')) state = 'death';
        else if (name.includes('idle')) state = 'idle';
        this.animations!.addClipFromGLTF(state, clip);
      });
      this.animations.play('idle');
    }
  }

  // ─── Input ────────────────────────────────────────────────────────────────

  private setupInputListeners(): void {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      if (e.key === 'Tab') {
        e.preventDefault();
        const prev = this.mode;
        const idx = MODE_CYCLE.indexOf(this.mode);
        this.mode = MODE_CYCLE[(idx + 1) % MODE_CYCLE.length];
        // Update camera offset for the new mode
        const cfg = MODE_CONFIGS[this.mode];
        this.cameraOffset.set(cfg.cameraOffset.x, cfg.cameraOffset.y, cfg.cameraOffset.z);
        this.callbacks.onModeChange?.(prev, this.mode);
      }
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.key.toLowerCase()); });
    window.addEventListener('mousedown', (e) => { if (e.button === 0) this.mouseDown = true; });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    window.addEventListener('mousemove', (e) => {
      if (this.mouseDown) { this.mouseDelta.x += e.movementX; this.mouseDelta.y += e.movementY; }
    });
  }

  private setMovementState(next: MovementState): void {
    if (next === this.movementState) return;
    const prev = this.movementState;
    this.movementState = next;
    this.callbacks.onMovementStateChange?.(prev, next);
  }

  // ─── Main update ──────────────────────────────────────────────────────────

  update(dt: number): void {
    // Camera rotation
    if (this.mouseDown) {
      this.cameraYaw -= this.mouseDelta.x * 0.003;
      this.cameraPitch = Math.max(0.1, Math.min(0.8, this.cameraPitch + this.mouseDelta.y * 0.003));
      this.mouseDelta.x = 0;
      this.mouseDelta.y = 0;
    }

    // Horizontal movement
    this.direction.set(0, 0, 0);
    let moving = false;
    if (this.keys.has('w')) { this.direction.z -= 1; moving = true; }
    if (this.keys.has('s')) { this.direction.z += 1; moving = true; }
    if (this.keys.has('q')) { this.direction.x -= 1; moving = true; }
    if (this.keys.has('e')) { this.direction.x += 1; moving = true; }
    if (this.keys.has('a')) { this.cameraYaw += this.turnSpeed * dt; }
    if (this.keys.has('d')) { this.cameraYaw -= this.turnSpeed * dt; }
    if (this.direction.length() > 0) this.direction.normalize();

    const moveDir = this.direction.clone();
    moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);
    const speedMult = CharacterController3D.SPEED_MULT[this.movementState];
    const modeMult = MODE_CONFIGS[this.mode].speedMultiplier;
    this.velocity.lerp(moveDir.multiplyScalar(this.baseMoveSpeed * speedMult * modeMult), dt * 5);
    this.model.position.x += this.velocity.x * dt;
    this.model.position.z += this.velocity.z * dt;

    // Vertical physics
    const groundHeight = this.getTerrainHeight(this.model.position.x, this.model.position.z);
    const feetY = this.model.position.y;
    const headY = feetY + this.physics.characterHeight;
    const { waterLevel } = this.physics;
    const inWater = feetY < waterLevel;
    const submerged = headY < waterLevel;

    if (inWater) {
      if (submerged) {
        this.setMovementState('swimming_underwater');
        this.oxygen = Math.max(0, this.oxygen - dt);
        this.callbacks.onOxygenChange?.(this.oxygen, this.physics.maxOxygen);
        if (this.oxygen <= 0) this.callbacks.onDrownDamage?.(this.physics.drownDamage * dt);
        if (!this.keys.has('s')) this.verticalVelocity += 4 * dt;
        if (this.keys.has(' ')) this.verticalVelocity += 8 * dt;
        if (this.keys.has('s')) this.verticalVelocity -= 3 * dt;
      } else {
        this.setMovementState('swimming_surface');
        this.oxygen = Math.min(this.physics.maxOxygen, this.oxygen + dt * 3);
        this.callbacks.onOxygenChange?.(this.oxygen, this.physics.maxOxygen);
        const surfaceTarget = waterLevel - 0.5;
        this.verticalVelocity = (surfaceTarget - feetY) * 5;
        if (this.keys.has(' ') && groundHeight !== null && groundHeight > waterLevel - 1) {
          this.verticalVelocity = this.physics.jumpForce * 0.7;
        }
      }
      this.callbacks.onStaminaDrain?.(this.physics.swimStaminaDrain * dt);
      this.verticalVelocity *= (1 - 2 * dt);
    } else {
      this.oxygen = Math.min(this.physics.maxOxygen, this.oxygen + dt * 5);
      const distToGround = groundHeight !== null ? feetY - groundHeight : 999;

      if (distToGround <= 0.2 && this.verticalVelocity <= 0) {
        if (!this.isGrounded) {
          const fallSpeed = Math.abs(this.verticalVelocity);
          if (fallSpeed > this.physics.fallDamageThreshold) {
            this.callbacks.onFallDamage?.((fallSpeed - this.physics.fallDamageThreshold) * this.physics.fallDamageScale);
            if (this.animations) { this.animations.play('hard_landing', { loop: false }); this.oneShotTimer = 0.8; }
          } else if (fallSpeed > 8 && this.animations) {
            this.animations.play('fall_roll', { loop: false }); this.oneShotTimer = 0.6;
          }
        }
        this.isGrounded = true; this.jumpCount = 0; this.verticalVelocity = 0;
        if (groundHeight !== null) this.model.position.y = groundHeight;
        this.setMovementState('ground');
      } else {
        this.isGrounded = false;
        this.verticalVelocity += this.physics.gravity * dt;
        this.setMovementState(this.verticalVelocity > 0 ? 'jumping' : 'falling');
      }

      if (this.keys.has(' ')) {
        const maxJumps = this.physics.doubleJump ? 2 : 1;
        if (this.jumpCount < maxJumps && (this.isGrounded || this.jumpCount > 0)) {
          this.verticalVelocity = this.physics.jumpForce;
          this.isGrounded = false; this.jumpCount++;
          this.setMovementState('jumping');
        }
        this.keys.delete(' ');
      }
    }

    this.model.position.y += this.verticalVelocity * dt;

    // Character rotation — mode-dependent
    if (this.mode === 'combat') {
      // Combat: face mouse/target direction
      this.model.rotation.y = this.cameraYaw + Math.PI;
    } else if ((this.mode === 'harvest' || this.mode === 'build') && moving) {
      // Harvest + Build: face movement direction
      const targetAngle = Math.atan2(this.velocity.x, this.velocity.z);
      this.model.rotation.y = THREE.MathUtils.lerp(this.model.rotation.y, targetAngle, dt * 8);
    }

    // Camera follow
    const cameraTarget = this.model.position.clone();
    const offsetRotated = this.cameraOffset.clone();
    offsetRotated.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);
    offsetRotated.y *= (1 + this.cameraPitch);
    this.camera.position.lerp(cameraTarget.clone().add(offsetRotated), dt * 5);
    this.camera.lookAt(cameraTarget.x, cameraTarget.y + 3, cameraTarget.z);

    // Animations
    if (this.animations) {
      if (this.oneShotTimer > 0) { this.oneShotTimer -= dt; this.animations.update(dt); this.wasMoving = moving; return; }
      if (this.wasMoving && !moving && this.movementState === 'ground') {
        this.animations.play('run_stop', { loop: false }); this.oneShotTimer = 0.4;
      }
      switch (this.movementState) {
        case 'climbing': this.animations.play('climb_top'); break;
        case 'falling': this.animations.play('falling'); break;
        case 'jumping': this.animations.play('jump'); break;
        case 'swimming_surface': this.animations.play(moving ? 'swim_surface' : 'idle'); break;
        case 'swimming_underwater': this.animations.play('swim_underwater'); break;
        case 'ground': default:
          if (moving) { this.animations.play(this.keys.has('shift') ? 'run' : 'walk'); this.idleVariantTimer = 0; }
          else {
            this.idleVariantTimer += dt;
            if (this.idleVariantTimer > 8 + Math.random() * 4) { this.idleVariantTimer = 0; this.useAltIdle = !this.useAltIdle; }
            this.animations.play(this.useAltIdle ? 'idle_alt' : 'idle');
          }
          break;
      }
      this.animations.update(dt);
    }
    this.wasMoving = moving;
  }
}
