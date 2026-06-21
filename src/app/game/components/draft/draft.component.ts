import { ChangeDetectionStrategy, Component, OnInit, inject, output, signal } from '@angular/core';
import { AugmentService } from '../../core/augment/augment.service';
import { type Augment } from '../../shared/models/augment.model';
import { AugmentCardComponent } from './augment-card/augment-card.component';

@Component({
  selector: 'app-draft',
  standalone: true,
  imports: [AugmentCardComponent],
  templateUrl: './draft.component.html',
  styleUrl: './draft.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DraftComponent implements OnInit {
  private readonly augmentService = inject(AugmentService);

  readonly augmentChosen = output<Augment>();

  protected readonly options = signal<Augment[]>([]);

  ngOnInit(): void {
    this.options.set(this.augmentService.generateDraftOptions(3));
  }

  protected select(augment: Augment): void {
    this.augmentChosen.emit(augment);
  }
}
