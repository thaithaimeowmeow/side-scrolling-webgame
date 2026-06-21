import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import {
  type PlayerClass,
  ALL_PLAYER_CLASSES,
  CLASS_CAPTAIN_STATS,
  CLASS_INFO,
  CLASS_NAMES,
} from '../../shared/models/player-class.model';
import { CLASS_CHARACTERS } from '../../pixi/assets/sprite-manifest';

@Component({
  selector: 'app-roster-select',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './roster-select.component.html',
  styleUrl: './roster-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RosterSelectComponent {
  private readonly router = inject(Router);
  private readonly gameState = inject(GameStateService);

  protected readonly classes = ALL_PLAYER_CLASSES;
  protected readonly names = CLASS_NAMES;
  protected readonly info = CLASS_INFO;
  protected readonly stats = CLASS_CAPTAIN_STATS;

  /** Crops the idle sprite strip to its first frame for a static preview. */
  protected previewStyle(cls: PlayerClass): Record<string, string | number> {
    const idle = CLASS_CHARACTERS[cls].animations.idle;
    const BOX = 112;
    return {
      'width.px': BOX,
      'height.px': BOX,
      'background-image': `url("${encodeURI(idle.url)}")`,
      'background-size': `${idle.frameCount * BOX}px ${BOX}px`,
      'background-repeat': 'no-repeat',
      'background-position': '0 0',
      'image-rendering': 'pixelated',
    };
  }

  protected fmtSpeed(n: number): string {
    return n.toFixed(2);
  }

  protected choose(cls: PlayerClass): void {
    this.gameState.setCaptain(cls);
    this.router.navigate(['/game']);
  }

  protected back(): void {
    this.router.navigate(['/']);
  }
}
