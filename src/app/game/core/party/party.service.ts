import { Injectable, inject, signal } from '@angular/core';
import { GameStateService } from '../services/game-state.service';
import { AugmentService } from '../augment/augment.service';
import { type HeroStats } from '../../shared/models/hero.model';
import {
  type PlayerClass,
  type UnitRow,
  ALL_PLAYER_CLASSES,
  CLASS_ALLY_STATS,
  CLASS_ROW,
  LEVELS_PER_MEMBER,
  MAX_PARTY,
} from '../../shared/models/player-class.model';

/** Per-recruit random roll applied to core combat stats (±15%). */
const STAT_VARIANCE = 0.15;

export interface PartyMember {
  readonly id: number;
  readonly cls: PlayerClass;
  readonly row: UnitRow;
  /** Class base stats scaled to the recruit-time level (before augments). */
  readonly baseStats: HeroStats;
  /** Live stats = baseStats + applicable augments. */
  stats: HeroStats;
  hp: number;
  maxHp: number;
}

/**
 * Source of truth for the player's class and recruited party members. Owns each
 * member's live HP and scope-resolved stats; the Pixi engine renders/fights
 * whatever this exposes and reports damage back here.
 */
@Injectable({ providedIn: 'root' })
export class PartyService {
  private readonly gameState = inject(GameStateService);
  private readonly augments = inject(AugmentService);

  /** The captain class lives in GameState (chosen at roster selection). */
  readonly playerClass = this.gameState.captainClass;
  readonly members = signal<PartyMember[]>([]);

  /** Total ever recruited (including the fallen) — gates level-based unlocks. */
  private recruited = 0;
  private nextId = 0;

  /** True when the current level has unlocked a recruit slot that isn't filled yet. */
  canRecruit(): boolean {
    const unlocked = Math.min(MAX_PARTY, Math.floor(this.gameState.level() / LEVELS_PER_MEMBER));
    return this.recruited < unlocked;
  }

  /** A random draft of class options to recruit. */
  generateRecruitOptions(count = 3): PlayerClass[] {
    const shuffled = [...ALL_PLAYER_CLASSES].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  /** Recruit the chosen class as a party member, scaled to the current level.
   * Each recruit also rolls an independent ±15% on its core combat stats, so two
   * units of the same class differ. Attack range / move speed stay at the class
   * value (they define the unit's role and formation spot). */
  recruitClass(cls: PlayerClass): void {
    if (this.recruited >= MAX_PARTY) return;

    const mul = 1 + (this.gameState.level() - 1) * 0.08;
    const row = CLASS_ROW[cls];
    const base = CLASS_ALLY_STATS[cls];
    const roll = (): number => 1 + (Math.random() * 2 - 1) * STAT_VARIANCE;
    const baseStats: HeroStats = {
      ...base,
      attack: Math.round(base.attack * mul * roll()),
      maxHp: Math.round(base.maxHp * mul * roll()),
      attackSpeed: Math.round(base.attackSpeed * roll() * 100) / 100,
    };
    const stats = this.augments.computeStatsFor(baseStats, { isCaptain: false, row });
    const member: PartyMember = {
      id: this.nextId++,
      cls,
      row,
      baseStats,
      stats,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
    };
    this.recruited++;
    this.members.update(list => [...list, member]);
  }

  /** Recompute every member's stats from current augments, topping up HP on max gains. */
  applyAugments(): void {
    this.members.update(list =>
      list.map(m => {
        const stats = this.augments.computeStatsFor(m.baseStats, { isCaptain: false, row: m.row });
        const gain = Math.max(0, stats.maxHp - m.maxHp);
        return { ...m, stats, maxHp: stats.maxHp, hp: Math.min(stats.maxHp, m.hp + gain) };
      }),
    );
  }

  /** Apply damage to a member; removes it if it falls. */
  damageMember(id: number, amount: number): void {
    let remove = false;
    this.members.update(list =>
      list.map(m => {
        if (m.id !== id) return m;
        const hp = m.hp - amount;
        if (hp <= 0) remove = true;
        return { ...m, hp };
      }),
    );
    if (remove) {
      this.members.update(list => list.filter(m => m.id !== id));
    }
  }

  reset(): void {
    // captainClass is owned + reset by GameStateService.
    this.members.set([]);
    this.recruited = 0;
    this.nextId = 0;
  }
}
