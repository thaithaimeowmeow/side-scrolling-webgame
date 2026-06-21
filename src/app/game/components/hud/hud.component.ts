import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EntityService } from '../../core/services/entity.service';
import { GameStateService } from '../../core/services/game-state.service';
import { AugmentService } from '../../core/augment/augment.service';
import { PartyService } from '../../core/party/party.service';
import { RARITY_COLORS } from '../../shared/models/augment.model';
import { CLASS_NAMES } from '../../shared/models/player-class.model';

@Component({
  selector: 'app-hud',
  standalone: true,
  imports: [],
  templateUrl: './hud.component.html',
  styleUrl: './hud.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HudComponent {
  protected readonly entity = inject(EntityService);
  protected readonly gameState = inject(GameStateService);
  protected readonly augmentService = inject(AugmentService);
  protected readonly party = inject(PartyService);
  protected readonly rarityColors = RARITY_COLORS;
  protected readonly classNames = CLASS_NAMES;

  /** The player's live (augment-modified) stats, shown in the party panel. */
  protected readonly heroStats = this.augmentService.computedHeroStats;

  protected round(n: number): number {
    return Math.round(n);
  }

  protected fmtSpeed(n: number): string {
    return n.toFixed(1);
  }

  protected readonly hpPercent = computed(() =>
    Math.max(0, Math.min(100, (this.entity.heroHp() / this.entity.heroMaxHp()) * 100)),
  );

  protected readonly xpPercent = computed(() =>
    Math.min(100, (this.gameState.experience() / this.gameState.experienceToNextLevel()) * 100),
  );

  protected formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
