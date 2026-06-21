import { Injectable } from '@angular/core';
import type { HeroStats } from '../../shared/models/hero.model';
import type { DamageResult } from '../../shared/models/damage-result.model';

@Injectable({ providedIn: 'root' })
export class CombatLogicService {
  calculateDamage(stats: HeroStats): DamageResult {
    const isCrit = Math.random() < stats.critChance;
    const base = stats.attack;
    const damage = Math.round(isCrit ? base * stats.critMultiplier : base);
    return { damage, isCrit };
  }

  applyDefense(rawDamage: number, defense: number): number {
    return Math.max(1, rawDamage - defense);
  }
}
