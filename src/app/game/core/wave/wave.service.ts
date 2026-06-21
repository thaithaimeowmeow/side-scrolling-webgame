import { Injectable, inject } from '@angular/core';
import { interval, Subject, Subscription } from 'rxjs';
import { GameStateService } from '../services/game-state.service';
import type { EnemyType } from '../../shared/models/enemy.model';

const WAVE_DURATION_SECONDS = 30;
const TICK_MS = 100;

@Injectable({ providedIn: 'root' })
export class WaveService {
  private readonly gameState = inject(GameStateService);

  readonly shouldSpawn$ = new Subject<EnemyType>();

  private sub: Subscription | null = null;
  private spawnAccumulator = 0;
  private waveAccumulator = 0;

  start(): void {
    this.spawnAccumulator = 0;
    this.waveAccumulator = 0;
    this.sub = interval(TICK_MS).subscribe(() => this.tick());
  }

  stop(): void {
    this.sub?.unsubscribe();
    this.sub = null;
  }

  getDifficultyMultiplier(wave: number): number {
    return 1 + (wave - 1) * 0.12;
  }

  reset(): void {
    this.stop();
    this.spawnAccumulator = 0;
    this.waveAccumulator = 0;
  }

  private tick(): void {
    const dt = TICK_MS / 1000;
    const wave = this.gameState.waveNumber();

    this.spawnAccumulator += dt;
    this.waveAccumulator += dt;
    this.gameState.addTime(dt);

    const spawnInterval = this.getSpawnInterval(wave);
    if (this.spawnAccumulator >= spawnInterval) {
      this.spawnAccumulator -= spawnInterval;
      this.shouldSpawn$.next(this.pickEnemyType(wave));
    }

    if (this.waveAccumulator >= WAVE_DURATION_SECONDS) {
      this.waveAccumulator = 0;
      this.gameState.incrementWave();
    }
  }

  private getSpawnInterval(wave: number): number {
    return Math.max(0.4, 2.2 - (wave - 1) * 0.12);
  }

  private pickEnemyType(wave: number): EnemyType {
    const pool: EnemyType[] =
      wave >= 10 ? ['orc', 'troll', 'demon', 'skeleton'] :
      wave >= 5  ? ['orc', 'troll', 'skeleton'] :
      wave >= 3  ? ['goblin', 'skeleton'] :
                   ['goblin'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
