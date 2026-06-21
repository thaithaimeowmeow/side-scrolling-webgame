import { Injectable, signal } from '@angular/core';
import type { GamePhase } from '../../shared/types/game-phase.type';
import type { EnemyType } from '../../shared/models/enemy.model';
import { BASE_HERO_STATS, type HeroStats } from '../../shared/models/hero.model';
import { type PlayerClass, CLASS_CAPTAIN_STATS, PLAYER_CLASS } from '../../shared/models/player-class.model';

@Injectable({ providedIn: 'root' })
export class GameStateService {
  readonly phase = signal<GamePhase>('menu');
  readonly waveNumber = signal<number>(1);
  readonly currency = signal<number>(0);
  readonly experience = signal<number>(0);
  readonly experienceToNextLevel = signal<number>(100);
  readonly level = signal<number>(1);
  readonly pendingSpawns = signal<EnemyType[]>([]);
  readonly captainClass = signal<PlayerClass>(PLAYER_CLASS);
  readonly heroBaseStats = signal<HeroStats>({ ...BASE_HERO_STATS });
  readonly killCount = signal<number>(0);
  readonly timeAlive = signal<number>(0); // seconds

  setPhase(phase: GamePhase): void {
    this.phase.set(phase);
  }

  /** Choose the captain class and seed the hero's base stats from its profile. */
  setCaptain(cls: PlayerClass): void {
    this.captainClass.set(cls);
    this.heroBaseStats.set({ ...CLASS_CAPTAIN_STATS[cls] });
  }

  addCurrency(amount: number): void {
    this.currency.update(c => c + amount);
  }

  addExperience(amount: number): void {
    this.experience.update(e => e + amount);
  }

  incrementKill(): void {
    this.killCount.update(k => k + 1);
  }

  addTime(seconds: number): void {
    this.timeAlive.update(t => t + seconds);
  }

  incrementWave(): void {
    this.waveNumber.update(w => w + 1);
  }

  clearPendingSpawns(): void {
    this.pendingSpawns.set([]);
  }

  /** Returns true if level increased. */
  checkLevelUp(): boolean {
    if (this.experience() < this.experienceToNextLevel()) return false;
    this.experience.update(e => e - this.experienceToNextLevel());
    this.level.update(l => l + 1);
    this.experienceToNextLevel.update(t => Math.floor(t * 1.6));
    return true;
  }

  reset(): void {
    this.phase.set('menu');
    this.waveNumber.set(1);
    this.currency.set(0);
    this.experience.set(0);
    this.experienceToNextLevel.set(100);
    this.level.set(1);
    this.pendingSpawns.set([]);
    this.captainClass.set(PLAYER_CLASS);
    this.heroBaseStats.set({ ...BASE_HERO_STATS });
    this.killCount.set(0);
    this.timeAlive.set(0);
  }
}
