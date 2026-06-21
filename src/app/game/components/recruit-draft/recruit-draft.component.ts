import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgStyle } from '@angular/common';
import {
  type PlayerClass,
  CLASS_ALLY_STATS,
  CLASS_INFO,
  CLASS_NAMES,
} from '../../shared/models/player-class.model';
import { CLASS_CHARACTERS } from '../../pixi/assets/sprite-manifest';

@Component({
  selector: 'app-recruit-draft',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './recruit-draft.component.html',
  styleUrl: './recruit-draft.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecruitDraftComponent {
  readonly options = input.required<PlayerClass[]>();
  readonly chosen = output<PlayerClass>();

  protected readonly names = CLASS_NAMES;
  protected readonly info = CLASS_INFO;
  protected readonly stats = CLASS_ALLY_STATS;

  protected previewStyle(cls: PlayerClass): Record<string, string | number> {
    const idle = CLASS_CHARACTERS[cls].animations.idle;
    const BOX = 104;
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

  protected select(cls: PlayerClass): void {
    this.chosen.emit(cls);
  }
}
