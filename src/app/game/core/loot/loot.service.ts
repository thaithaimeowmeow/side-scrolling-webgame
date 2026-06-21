import { Injectable, inject } from '@angular/core';
import { GameStateService } from '../services/game-state.service';

@Injectable({ providedIn: 'root' })
export class LootService {
  private readonly gameState = inject(GameStateService);

  /** Awards XP and gold. Returns true if player leveled up. */
  awardKill(xp: number, gold: number): boolean {
    this.gameState.addCurrency(gold);
    this.gameState.addExperience(xp);
    this.gameState.incrementKill();
    return this.gameState.checkLevelUp();
  }
}
