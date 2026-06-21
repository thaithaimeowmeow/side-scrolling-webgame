import { Injectable, signal } from '@angular/core';
import { ENEMY_TEMPLATES, type Enemy, type EnemyType } from '../../shared/models/enemy.model';
import { type HeroPosition } from '../../shared/models/hero.model';
import { BASE_HERO_STATS } from '../../shared/models/hero.model';
import { HERO_X, HERO_Y_DEFAULT } from '../../shared/types/game-constants';

@Injectable({ providedIn: 'root' })
export class EntityService {
  readonly heroPosition = signal<HeroPosition>({ x: HERO_X, y: HERO_Y_DEFAULT });
  readonly heroHp = signal<number>(BASE_HERO_STATS.maxHp);
  readonly heroMaxHp = signal<number>(BASE_HERO_STATS.maxHp);
  readonly enemyList = signal<Enemy[]>([]);

  private idCounter = 0;

  setHeroPosition(x: number, y: number): void {
    this.heroPosition.set({ x, y });
  }

  damageHero(damage: number): void {
    this.heroHp.update(hp => Math.max(0, hp - damage));
  }

  healHero(amount: number): void {
    this.heroHp.update(hp => Math.min(this.heroMaxHp(), hp + amount));
  }

  setHeroMaxHp(maxHp: number): void {
    const diff = maxHp - this.heroMaxHp();
    this.heroMaxHp.set(maxHp);
    if (diff > 0) {
      this.heroHp.update(hp => hp + diff);
    } else {
      this.heroHp.update(hp => Math.min(hp, maxHp));
    }
  }

  spawnEnemy(type: EnemyType, difficultyMultiplier = 1): Enemy {
    const template = ENEMY_TEMPLATES[type];
    const id = `${type}_${++this.idCounter}`;
    const enemy: Enemy = {
      id,
      type,
      maxHp: Math.round(template.maxHp * difficultyMultiplier),
      hp: Math.round(template.maxHp * difficultyMultiplier),
      attack: Math.round(template.attack * difficultyMultiplier),
      attackSpeed: template.attackSpeed,
      attackRange: template.attackRange,
      moveSpeed: template.moveSpeed,
      xpValue: template.xpValue,
      goldValue: template.goldValue,
      width: template.width,
      height: template.height,
    };
    this.enemyList.update(list => [...list, enemy]);
    return enemy;
  }

  removeEnemy(id: string): void {
    this.enemyList.update(list => list.filter(e => e.id !== id));
  }

  reset(): void {
    this.heroPosition.set({ x: HERO_X, y: HERO_Y_DEFAULT });
    this.heroHp.set(BASE_HERO_STATS.maxHp);
    this.heroMaxHp.set(BASE_HERO_STATS.maxHp);
    this.enemyList.set([]);
    this.idCounter = 0;
  }
}
