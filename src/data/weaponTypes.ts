/**
 * @grudge/game-core — Weapon Types & Animation Category Mapping
 *
 * 27 weapon types → 4 CDN animation categories.
 */
import type { WeaponType, AnimCategory } from '../types/index.js';

export const WEAPON_ANIM_CATEGORY: Record<WeaponType, AnimCategory> = {
  // 1h melee → sword-shield animations
  'sword':         'sword-shield',
  'sword-shield':  'sword-shield',
  'axe':           'sword-shield',
  'dagger':        'sword-shield',
  'hammer1h':      'sword-shield',
  'mace':          'sword-shield',
  // 2h melee → greatsword animations
  'greatsword':    'greatsword',
  'greataxe':      'greatsword',
  'hammer2h':      'greatsword',
  'spear':         'greatsword',
  // Ranged → longbow animations
  'bow':           'longbow',
  'longbow':       'longbow',
  'crossbow':      'longbow',
  'gun':           'longbow',
  // Caster (staves) → magic animations
  'fire-staff':    'magic',
  'frost-staff':   'magic',
  'nature-staff':  'magic',
  'holy-staff':    'magic',
  'arcane-staff':  'magic',
  'lightning-staff':'magic',
  // Caster (tomes) → magic animations
  'fire-tome':     'magic',
  'frost-tome':    'magic',
  'nature-tome':   'magic',
  'holy-tome':     'magic',
  'arcane-tome':   'magic',
  'lightning-tome': 'magic',
  'magic':         'magic',
  // Unarmed
  'unarmed':       'sword-shield',
};

/** Class → default weapon type */
export const CLASS_WEAPON_MAP: Record<string, WeaponType> = {
  warrior: 'sword',
  ranger:  'bow',
  mage:    'arcane-staff',
  worg:    'greatsword',
};
