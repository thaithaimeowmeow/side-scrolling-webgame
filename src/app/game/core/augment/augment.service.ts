import { Injectable, computed, inject, signal } from '@angular/core';
import {
  type Augment,
  type AugmentTag,
  type StatModifier,
  type TargetScope,
} from '../../shared/models/augment.model';
import { type HeroStats } from '../../shared/models/hero.model';
import { type UnitRow, CLASS_ROW } from '../../shared/models/player-class.model';
import { GameStateService } from '../services/game-state.service';
import { AUGMENT_POOL, SYNERGIES } from './augment-pool.data';

/** Identifies a unit for augment target-scope resolution. */
export interface UnitContext {
  isCaptain: boolean;
  row: UnitRow;
}

@Injectable({ providedIn: 'root' })
export class AugmentService {
  private readonly gameState = inject(GameStateService);

  readonly activeAugments = signal<Augment[]>([]);

  /** The captain (hero) stats: base + every augment whose scope reaches the captain. */
  readonly computedHeroStats = computed<HeroStats>(() =>
    this.computeStatsFor(this.gameState.heroBaseStats(), {
      isCaptain: true,
      row: CLASS_ROW[this.gameState.captainClass()],
    }),
  );

  addAugment(augment: Augment): void {
    this.activeAugments.update(list => [...list, augment]);
  }

  generateDraftOptions(count = 3): Augment[] {
    const active = new Set(this.activeAugments().map(a => a.id));
    const available = AUGMENT_POOL.filter(a => !active.has(a.id));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  reset(): void {
    this.activeAugments.set([]);
  }

  /**
   * Apply every active augment whose target scope reaches `ctx` on top of `base`.
   * Synergy bonuses are captain-only (they represent the player's overall build).
   */
  computeStatsFor(base: HeroStats, ctx: UnitContext): HeroStats {
    const augments = this.activeAugments();
    const modifiers: StatModifier[] = augments
      .filter(a => this.appliesTo(a.targetScope ?? 'captain', ctx))
      .flatMap(a => a.modifiers);

    if (ctx.isCaptain) {
      modifiers.push(...this.calculateSynergyModifiers(augments));
    }

    return this.applyModifiers(base, modifiers);
  }

  private appliesTo(scope: TargetScope, ctx: UnitContext): boolean {
    switch (scope) {
      case 'captain':
        return ctx.isCaptain;
      case 'party':
        return true; // every ally, captain included
      case 'frontline':
        return ctx.row === 'frontline';
      case 'backline':
        return ctx.row === 'backline';
      case 'randomAlly':
      case 'summons':
        return false; // reserved — not yet assignable
    }
  }

  private applyModifiers(base: HeroStats, modifiers: StatModifier[]): HeroStats {
    const stats: HeroStats = { ...base };

    // Flat first, then percent.
    for (const mod of modifiers) {
      if (mod.type === 'flat') {
        (stats[mod.stat] as number) += mod.value;
      }
    }
    for (const mod of modifiers) {
      if (mod.type === 'percent') {
        (stats[mod.stat] as number) *= 1 + mod.value;
      }
    }

    stats.critChance = Math.min(0.95, Math.max(0, stats.critChance));
    stats.defense = Math.max(0, stats.defense);
    stats.regenPerSecond = Math.max(0, stats.regenPerSecond);
    stats.maxHp = Math.max(1, Math.round(stats.maxHp));
    return stats;
  }

  private calculateSynergyModifiers(augments: Augment[]): StatModifier[] {
    const tagCounts = new Map<AugmentTag, number>();
    for (const aug of augments) {
      for (const tag of aug.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      }
    }

    const result: StatModifier[] = [];
    for (const synergy of SYNERGIES) {
      const tag = synergy.tags[0];
      if ((tagCounts.get(tag) ?? 0) >= synergy.requiredCount) {
        result.push(...synergy.modifiers);
      }
    }
    return result;
  }
}
