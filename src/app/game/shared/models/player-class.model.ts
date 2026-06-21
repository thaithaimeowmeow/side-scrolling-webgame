import { type HeroStats } from './hero.model';

/** Playable character archetypes. Each maps to a Blue-faction sprite. */
export type PlayerClass = 'pawn' | 'warrior' | 'archer' | 'lancer' | 'monk';

/** Default captain class (used before the player picks one, and on reset). */
export const PLAYER_CLASS: PlayerClass = 'pawn';

/** Every selectable captain class, in roster-screen display order. */
export const ALL_PLAYER_CLASSES: readonly PlayerClass[] = ['pawn', 'warrior', 'archer', 'lancer', 'monk'];

/** Maximum number of recruited party members (the player is separate). */
export const MAX_PARTY = 4;

/** A party slot unlocks every this many levels (filled via the recruit draft). */
export const LEVELS_PER_MEMBER = 5;

export const CLASS_NAMES: Record<PlayerClass, string> = {
  pawn: 'Pawn',
  warrior: 'Warrior',
  archer: 'Archer',
  lancer: 'Lancer',
  monk: 'Monk',
};

/** Battle row, used by frontline/backline augment scopes. Melee = front, ranged = back. */
export type UnitRow = 'frontline' | 'backline';

export const CLASS_ROW: Record<PlayerClass, UnitRow> = {
  pawn: 'frontline',
  warrior: 'frontline',
  lancer: 'frontline',
  archer: 'backline',
  monk: 'backline',
};

/**
 * Starting stats when a class is the player's captain. Distinct profiles make
 * the roster choice matter: Warrior tanks, Archer glass-cannons from range,
 * Monk sustains, Lancer skirmishes, Pawn stays balanced/flexible.
 */
export const CLASS_CAPTAIN_STATS: Record<PlayerClass, HeroStats> = {
  // Melee classes keep range < RANGED_ATTACK_THRESHOLD (they walk up + lunge);
  // ranged classes stay >= it (they fire projectiles from the back).
  pawn: {
    maxHp: 100, attack: 15, attackSpeed: 1.0, attackRange: 130, moveSpeed: 300,
    defense: 0, critChance: 0.05, critMultiplier: 2, regenPerSecond: 0,
  },
  warrior: {
    maxHp: 150, attack: 16, attackSpeed: 0.95, attackRange: 110, moveSpeed: 280,
    defense: 5, critChance: 0.05, critMultiplier: 2, regenPerSecond: 0,
  },
  archer: {
    maxHp: 85, attack: 11, attackSpeed: 1.5, attackRange: 380, moveSpeed: 300,
    defense: 0, critChance: 0.15, critMultiplier: 2, regenPerSecond: 0,
  },
  lancer: {
    maxHp: 115, attack: 19, attackSpeed: 0.9, attackRange: 160, moveSpeed: 320,
    defense: 2, critChance: 0.08, critMultiplier: 2, regenPerSecond: 0,
  },
  monk: {
    maxHp: 120, attack: 12, attackSpeed: 1.1, attackRange: 240, moveSpeed: 300,
    defense: 2, critChance: 0.05, critMultiplier: 2, regenPerSecond: 2,
  },
};

export interface ClassInfo {
  role: string;
  blurb: string;
  tags: string[];
}

/** Display copy for the roster-selection screen. */
export const CLASS_INFO: Record<PlayerClass, ClassInfo> = {
  pawn: {
    role: 'Flexible',
    blurb: 'Balanced foundation that adapts to any build and synergy.',
    tags: ['Adaptable'],
  },
  warrior: {
    role: 'Frontline',
    blurb: 'Durable melee bruiser — high HP and armor, short reach.',
    tags: ['Warrior', 'Tank'],
  },
  archer: {
    role: 'Ranged DPS',
    blurb: 'Long-range critical damage. Fragile but deadly.',
    tags: ['Swift', 'Critical'],
  },
  lancer: {
    role: 'Skirmisher',
    blurb: 'Mobile mid-range fighter with heavy, piercing hits.',
    tags: ['Warrior', 'Swift'],
  },
  monk: {
    role: 'Support',
    blurb: 'Steady mid-range damage with self-sustain (HP regen).',
    tags: ['Support', 'Vampiric'],
  },
};

/**
 * Combat stats used when a class fights as an AI party member. Allies stand
 * behind the hero, deal damage, and have their own HP (enemies split attacks
 * across the whole group). The player's own stats come from augments instead.
 */
export const CLASS_ALLY_STATS: Record<PlayerClass, HeroStats> = {
  // Melee classes have short range so they walk up to the enemy line; ranged stay back.
  pawn: allyStats(80, 12, 1.2, 65, 0.08, 170),
  warrior: allyStats(130, 18, 0.9, 80, 0.1, 160),
  archer: allyStats(70, 10, 1.6, 400, 0.15, 150),
  lancer: allyStats(150, 22, 0.8, 120, 0.08, 200),
  monk: allyStats(95, 14, 1.1, 360, 0.05, 150),
};

function allyStats(
  maxHp: number,
  attack: number,
  attackSpeed: number,
  attackRange: number,
  critChance: number,
  moveSpeed: number,
): HeroStats {
  return {
    maxHp,
    attack,
    attackSpeed,
    attackRange,
    moveSpeed,
    defense: 0,
    critChance,
    critMultiplier: 2,
    regenPerSecond: 0,
  };
}
