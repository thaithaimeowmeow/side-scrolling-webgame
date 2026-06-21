import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { type Augment, RARITY_COLORS } from '../../../shared/models/augment.model';

@Component({
  selector: 'app-augment-card',
  standalone: true,
  imports: [],
  templateUrl: './augment-card.component.html',
  styleUrl: './augment-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AugmentCardComponent {
  readonly augment = input.required<Augment>();
  readonly selected = output<Augment>();

  private readonly scopeLabels: Record<string, string> = {
    captain: 'HERO',
    party: 'PARTY',
    frontline: 'FRONTLINE',
    backline: 'BACKLINE',
    randomAlly: 'RANDOM ALLY',
    summons: 'SUMMONS',
  };

  protected getBorderColor(): string {
    return RARITY_COLORS[this.augment().rarity];
  }

  protected scopeLabel(): string {
    return this.scopeLabels[this.augment().targetScope ?? 'captain'];
  }

  protected formatModifier(mod: { stat: string; type: 'flat' | 'percent'; value: number }): string {
    const sign = mod.value > 0 ? '+' : '';
    if (mod.type === 'percent') return `${mod.stat}: ${sign}${(mod.value * 100).toFixed(0)}%`;
    return `${mod.stat}: ${sign}${mod.value}`;
  }

  protected select(): void {
    this.selected.emit(this.augment());
  }
}
