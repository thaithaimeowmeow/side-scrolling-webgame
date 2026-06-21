export interface HeroStats {
  maxHp: number;
  attack: number;
  attackSpeed: number;    // attacks per second
  attackRange: number;    // pixels
  moveSpeed: number;      // pixels per second
  defense: number;        // flat damage reduction
  critChance: number;     // 0–1
  critMultiplier: number; // e.g. 2.0
  regenPerSecond: number; // HP regenerated per second
}

export const BASE_HERO_STATS: HeroStats = {
  maxHp: 100, attack: 15, attackSpeed: 1.0, attackRange: 130, moveSpeed: 300,
  defense: 0, critChance: 0.05, critMultiplier: 2, regenPerSecond: 0,
};

export interface HeroPosition {
  x: number;
  y: number;
}
