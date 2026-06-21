import type { HeroStats } from './hero.model';

export type AugmentRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type AugmentTag =
  | 'Mage'
  | 'Swift'
  | 'Vampiric'
  | 'Warrior'
  | 'Summoner'
  | 'Critical'
  | 'Tank'
  | 'Poison'
  | 'Fire'
  | 'Lightning';

export interface StatModifier {
  stat: keyof HeroStats;
  type: 'flat' | 'percent';
  value: number;
}

/**
 * Which units an augment's modifiers apply to.
 * - captain    : the player's hero only (default)
 * - party      : every ally, including the captain
 * - frontline  : melee-row units (incl. the captain if melee)
 * - backline   : ranged-row units
 * - randomAlly : one random ally (reserved — not yet assigned)
 * - summons    : summoned creatures (reserved — no summons yet)
 */
export type TargetScope = 'captain' | 'party' | 'randomAlly' | 'frontline' | 'backline' | 'summons';

export interface Augment {
  id: string;
  name: string;
  description: string;
  rarity: AugmentRarity;
  tags: AugmentTag[];
  modifiers: StatModifier[];
  /** Defaults to 'captain' (hero-only) when omitted. */
  targetScope?: TargetScope;
  specialEffect?: string;
}

export interface Synergy {
  tags: AugmentTag[];
  requiredCount: number;
  name: string;
  description: string;
  modifiers: StatModifier[];
}

export const RARITY_COLORS: Record<AugmentRarity, string> = {
  common: '#9e9e9e',
  rare: '#2196f3',
  epic: '#9c27b0',
  legendary: '#ff9800',
};

export const RARITY_WEIGHTS: Record<AugmentRarity, number> = {
  common: 60,
  rare: 25,
  epic: 12,
  legendary: 3,
};
