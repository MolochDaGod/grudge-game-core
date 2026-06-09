/**
 * @grudge/game-core — Model Manifest
 *
 * Central registry for all 3D character models & animations.
 * All assets served from R2 CDN: assets.grudge-studio.com
 */
import type { AnimState3D, AnimCategory, AnimationDef, ModelUnit, WeaponType, SkeletonType } from '../types/index.js';
import { getCdnBase, resolveModelUrl } from './assetConfig.js';
import { WEAPON_ANIM_CATEGORY, CLASS_WEAPON_MAP } from './weaponTypes.js';

// ── Animation sets per weapon category ──────────────────────────────────────

function animPath(weapon: string, file: string): string {
  return `${getCdnBase()}/models/animations/${weapon}/${file}`;
}

function getAnimSets(): Record<AnimCategory, Partial<Record<AnimState3D, AnimationDef>>> {
  return {
    'sword-shield': {
      idle:      { file: animPath('sword-shield', 'sword and shield idle.glb'), loop: true },
      run:       { file: animPath('sword-shield', 'sword and shield run.glb'), loop: true },
      attack1:   { file: animPath('sword-shield', 'sword and shield attack.glb'), loop: false },
      attack2:   { file: animPath('sword-shield', 'sword and shield attack (2).glb'), loop: false },
      attack3:   { file: animPath('sword-shield', 'sword and shield attack (3).glb'), loop: false },
      block:     { file: animPath('sword-shield', 'sword and shield block.glb'), loop: false },
      blockIdle: { file: animPath('sword-shield', 'sword and shield block idle.glb'), loop: true },
      death:     { file: animPath('sword-shield', 'sword and shield death.glb'), loop: false },
      jump:      { file: animPath('sword-shield', 'sword and shield jump.glb'), loop: false },
      kick:      { file: animPath('sword-shield', 'sword and shield kick.glb'), loop: false },
      slash1:    { file: animPath('sword-shield', 'sword and shield slash.glb'), loop: false },
      slash2:    { file: animPath('sword-shield', 'sword and shield slash (2).glb'), loop: false },
      cast:      { file: animPath('sword-shield', 'sword and shield casting.glb'), loop: false },
      crouch:    { file: animPath('sword-shield', 'sword and shield crouch idle.glb'), loop: true },
      impact:    { file: animPath('sword-shield', 'sword and shield impact.glb'), loop: false },
      draw:      { file: animPath('sword-shield', 'draw sword 1.glb'), loop: false },
    },
    greatsword: {
      idle:      { file: animPath('greatsword', 'great sword idle.glb'), loop: true },
      run:       { file: animPath('greatsword', 'great sword run.glb'), loop: true },
      walk:      { file: animPath('greatsword', 'great sword walk.glb'), loop: true },
      attack1:   { file: animPath('greatsword', 'great sword attack.glb'), loop: false },
      slash1:    { file: animPath('greatsword', 'great sword slash.glb'), loop: false },
      slash2:    { file: animPath('greatsword', 'great sword slash (2).glb'), loop: false },
      attack2:   { file: animPath('greatsword', 'great sword slash (3).glb'), loop: false },
      block:     { file: animPath('greatsword', 'great sword blocking.glb'), loop: false },
      death:     { file: animPath('sword-shield', 'sword and shield death.glb'), loop: false },
      jump:      { file: animPath('greatsword', 'great sword jump.glb'), loop: false },
      special:   { file: animPath('greatsword', 'great sword high spin attack.glb'), loop: false },
      kick:      { file: animPath('greatsword', 'great sword kick.glb'), loop: false },
      cast:      { file: animPath('greatsword', 'great sword casting.glb'), loop: false },
      impact:    { file: animPath('greatsword', 'great sword impact.glb'), loop: false },
      draw:      { file: animPath('greatsword', 'draw a great sword 1.glb'), loop: false },
    },
    longbow: {
      idle:      { file: animPath('longbow', 'standing idle 01.glb'), loop: true },
      run:       { file: animPath('longbow', 'standing run forward.glb'), loop: true },
      walk:      { file: animPath('longbow', 'standing walk forward.glb'), loop: true },
      attack1:   { file: animPath('longbow', 'standing draw arrow.glb'), loop: false },
      attack2:   { file: animPath('longbow', 'standing aim recoil.glb'), loop: false },
      attack3:   { file: animPath('longbow', 'standing aim overdraw.glb'), loop: false },
      block:     { file: animPath('longbow', 'standing block.glb'), loop: false },
      death:     { file: animPath('longbow', 'standing death forward 01.glb'), loop: false },
      dodge:     { file: animPath('longbow', 'standing dodge forward.glb'), loop: false },
      kick:      { file: animPath('longbow', 'standing melee kick.glb'), loop: false },
      draw:      { file: animPath('longbow', 'standing equip bow.glb'), loop: false },
      special:   { file: animPath('longbow', 'standing dive forward.glb'), loop: false },
    },
    magic: {
      idle:      { file: animPath('magic', 'standing idle 02.glb'), loop: true },
      attack1:   { file: animPath('magic', 'Standing 1H Magic Attack 01.glb'), loop: false },
      cast:      { file: animPath('magic', 'standing 1H cast spell 01.glb'), loop: false },
      attack2:   { file: animPath('magic', 'Standing 2H Magic Attack 01.glb'), loop: false },
      attack3:   { file: animPath('magic', 'Standing 2H Magic Attack 02.glb'), loop: false },
      special:   { file: animPath('magic', 'Standing 2H Magic Area Attack 01.glb'), loop: false },
      block:     { file: animPath('magic', 'Standing Block Start.glb'), loop: false },
      blockIdle: { file: animPath('magic', 'Standing Block Idle.glb'), loop: true },
      crouch:    { file: animPath('magic', 'Crouch Idle.glb'), loop: true },
    },
  };
}

// ── Character model registry ────────────────────────────────────────────────

function getModelManifest(): Record<string, ModelUnit> {
  const CDN = getCdnBase();
  const RACE_BASE = `${CDN}/models/characters/races`;
  const CHAR_BASE = `${CDN}/models/characters`;

  return {
    // 6 canonical Grudge race characters (all Mixamo-24)
    human:      { id: 'human',      name: 'Human',      modelPath: `${RACE_BASE}/human.glb`,      scale: 1.0,  weaponType: 'sword',       skeleton: 'mixamo-24', jointCount: 24 },
    barbarian:  { id: 'barbarian',  name: 'Barbarian',  modelPath: `${RACE_BASE}/barbarian.glb`,  scale: 1.1,  weaponType: 'greataxe',    skeleton: 'mixamo-24', jointCount: 24 },
    dwarf:      { id: 'dwarf',      name: 'Dwarf',      modelPath: `${RACE_BASE}/dwarf.glb`,      scale: 0.85, weaponType: 'hammer1h',    skeleton: 'mixamo-24', jointCount: 24 },
    elf:        { id: 'elf',        name: 'Elf',        modelPath: `${RACE_BASE}/elf.glb`,        scale: 1.0,  weaponType: 'bow',         skeleton: 'mixamo-24', jointCount: 24 },
    orc:        { id: 'orc',        name: 'Orc',        modelPath: `${RACE_BASE}/orc.glb`,        scale: 1.15, weaponType: 'greatsword',  skeleton: 'mixamo-24', jointCount: 24 },
    undead:     { id: 'undead',     name: 'Undead',     modelPath: `${RACE_BASE}/undead.glb`,     scale: 1.0,  weaponType: 'sword',       skeleton: 'mixamo-24', jointCount: 24 },
    // Faction NPC
    'fabled-worker': { id: 'fabled-worker', name: 'Fabled Worker', modelPath: `${CHAR_BASE}/fabledworker.glb`, scale: 1.0, weaponType: 'unarmed', skeleton: 'mixamo-24', jointCount: 24 },
    // Detailed character models
    'barbarian-glad': { id: 'barbarian-glad', name: 'Barbarian Gladiator', modelPath: `${CHAR_BASE}/barbarianglad.glb`, scale: 1.1, weaponType: 'greatsword', skeleton: 'mixamo-24', jointCount: 24 },
    berserker:    { id: 'berserker',    name: 'Berserker',    modelPath: `${CHAR_BASE}/berserker.glb`,   scale: 1.1, weaponType: 'greatsword', skeleton: 'mixamo-24', jointCount: 24 },
    'elf-ranger': { id: 'elf-ranger',   name: 'Elf Ranger',  modelPath: `${CHAR_BASE}/elfranger.glb`,   scale: 1.0, weaponType: 'longbow',    skeleton: 'mixamo-24', jointCount: 24 },
    'goblin-crew':{ id: 'goblin-crew',  name: 'Goblin Crew', modelPath: `${CHAR_BASE}/goblincr3w.glb`,  scale: 0.8, weaponType: 'unarmed',    skeleton: 'mixamo-24', jointCount: 24 },
    siegeman:     { id: 'siegeman',      name: 'Siege Man',   modelPath: `${CHAR_BASE}/siegeman.glb`,    scale: 1.1, weaponType: 'greatsword', skeleton: 'mixamo-24', jointCount: 24 },
    // Non-Mixamo-24 models
    knight:      { id: 'knight',      name: 'Knight',      modelPath: `${CHAR_BASE}/knight.glb`,      scale: 1.0, weaponType: 'sword-shield', skeleton: 'custom',    jointCount: 31 },
    adventurer:  { id: 'adventurer',  name: 'Adventurer',  modelPath: `${CHAR_BASE}/adventurer.glb`,  scale: 1.0, weaponType: 'sword-shield', skeleton: 'mixamo-62', jointCount: 62 },
    demon:       { id: 'demon',       name: 'Demon',       modelPath: `${CHAR_BASE}/demon.glb`,       scale: 1.2, weaponType: 'greatsword',   skeleton: 'custom',    jointCount: 0  },
    dragon:      { id: 'dragon',      name: 'Dragon',      modelPath: `${CHAR_BASE}/dragon.glb`,      scale: 1.5, weaponType: 'unarmed',      skeleton: 'custom',    jointCount: 0  },
    wolf:        { id: 'wolf',        name: 'Wolf',        modelPath: `${CHAR_BASE}/wolf.glb`,        scale: 1.0, weaponType: 'unarmed',      skeleton: 'custom',    jointCount: 0  },
  };
}

// ── Race × Class matrix ─────────────────────────────────────────────────────

const RACE_MODEL_MATRIX: Record<string, Record<string, string>> = {
  human:     { warrior: 'human',     mage: 'human',     ranger: 'human',     worg: 'human' },
  barbarian: { warrior: 'barbarian', mage: 'barbarian', ranger: 'barbarian', worg: 'barbarian' },
  undead:    { warrior: 'undead',    mage: 'undead',    ranger: 'undead',    worg: 'undead' },
  orc:       { warrior: 'orc',       mage: 'orc',       ranger: 'orc',       worg: 'orc' },
  elf:       { warrior: 'elf',       mage: 'elf',       ranger: 'elf',       worg: 'elf' },
  dwarf:     { warrior: 'dwarf',     mage: 'dwarf',     ranger: 'dwarf',     worg: 'dwarf' },
};

// ── Public API ──────────────────────────────────────────────────────────────

export function getModelManifestRegistry(): Record<string, ModelUnit> {
  return getModelManifest();
}

export function getModelForCharacter(raceId: string, classId: string): ModelUnit {
  const manifest = getModelManifest();
  const modelId = RACE_MODEL_MATRIX[raceId]?.[classId] ?? raceId;
  let unit = manifest[modelId];
  if (!unit || unit.skeleton !== 'mixamo-24') unit = manifest.human;
  const weaponType = CLASS_WEAPON_MAP[classId] ?? unit.weaponType;
  return { ...unit, weaponType };
}

export function getAnimationSet(weaponType: WeaponType): Partial<Record<AnimState3D, AnimationDef>> {
  const sets = getAnimSets();
  if (weaponType in sets) return sets[weaponType as AnimCategory];
  const category = WEAPON_ANIM_CATEGORY[weaponType] ?? 'sword-shield';
  return sets[category];
}

export function getCharacterAnimation(raceId: string, classId: string, state: AnimState3D): AnimationDef | null {
  const model = getModelForCharacter(raceId, classId);
  if (model.animOverrides?.[state]) return model.animOverrides[state]!;
  const set = getAnimationSet(model.weaponType);
  return set[state] ?? null;
}

export function isAnimationCompatible(modelId: string): boolean {
  return getModelManifest()[modelId]?.skeleton === 'mixamo-24';
}

export function getAvailableStates(weaponType: WeaponType): AnimState3D[] {
  return Object.keys(getAnimationSet(weaponType)) as AnimState3D[];
}

export { resolveModelUrl } from './assetConfig.js';
