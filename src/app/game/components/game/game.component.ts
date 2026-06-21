import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { PixiEngineService } from '../../pixi/engine/pixi-engine.service';
import { WaveService } from '../../core/wave/wave.service';
import { LootService } from '../../core/loot/loot.service';
import { AugmentService } from '../../core/augment/augment.service';
import { EntityService } from '../../core/services/entity.service';
import { GameStateService } from '../../core/services/game-state.service';
import { PartyService } from '../../core/party/party.service';
import { type Augment } from '../../shared/models/augment.model';
import { type PlayerClass } from '../../shared/models/player-class.model';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../../shared/types/game-constants';

export type ViewMode = '1x' | '2x' | 'full';

import { HudComponent } from '../hud/hud.component';
import { DraftComponent } from '../draft/draft.component';
import { RecruitDraftComponent } from '../recruit-draft/recruit-draft.component';
import { GameOverComponent } from '../game-over/game-over.component';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [HudComponent, DraftComponent, RecruitDraftComponent, GameOverComponent],
  templateUrl: './game.component.html',
  styleUrl: './game.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameComponent implements AfterViewInit, OnDestroy {
  private readonly pixiEngine = inject(PixiEngineService);
  private readonly waveService = inject(WaveService);
  private readonly lootService = inject(LootService);
  private readonly augmentService = inject(AugmentService);
  private readonly entity = inject(EntityService);
  private readonly gameState = inject(GameStateService);
  private readonly party = inject(PartyService);

  protected readonly phase = this.gameState.phase;

  /** Class options shown during the recruit draft. */
  protected readonly recruitOptions = signal<PlayerClass[]>([]);

  /** Display zoom of the fixed 1280x720 render surface. */
  protected readonly viewMode = signal<ViewMode>('full');
  private readonly viewport = signal({ w: window.innerWidth, h: window.innerHeight });

  /** Pixel size of the on-screen stage for the current view mode. */
  protected readonly stageSize = computed(() => {
    const mode = this.viewMode();
    if (mode === '1x') return { w: CANVAS_WIDTH, h: CANVAS_HEIGHT };
    if (mode === '2x') return { w: CANVAS_WIDTH * 2, h: CANVAS_HEIGHT * 2 };
    const { w, h } = this.viewport();
    const scale = Math.min(w / CANVAS_WIDTH, h / CANVAS_HEIGHT);
    return { w: Math.round(CANVAS_WIDTH * scale), h: Math.round(CANVAS_HEIGHT * scale) };
  });

  private readonly canvasEl = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  @HostListener('window:resize')
  protected onResize(): void {
    this.viewport.set({ w: window.innerWidth, h: window.innerHeight });
  }

  protected setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  constructor() {
    effect(() => {
      const stats = this.augmentService.computedHeroStats();
      this.pixiEngine.updateHeroStats(stats);
      this.entity.setHeroMaxHp(stats.maxHp);
    });

    effect(() => {
      this.pixiEngine.updateHeroHp(this.entity.heroHp(), this.entity.heroMaxHp());
    });

    // Angular owns the party; the engine renders whatever the roster says.
    effect(() => {
      this.pixiEngine.syncParty(this.party.members());
    });

    this.waveService.shouldSpawn$.pipe(takeUntilDestroyed()).subscribe(type => {
      const multiplier = this.waveService.getDifficultyMultiplier(this.gameState.waveNumber());
      const enemy = this.entity.spawnEnemy(type, multiplier);
      this.pixiEngine.addEnemy(enemy);
    });

    this.pixiEngine.events$.pipe(takeUntilDestroyed()).subscribe(event => {
      switch (event.type) {
        case 'enemyDied': {
          this.entity.removeEnemy(event.enemyId);
          this.applyVampiricEffect();
          const leveledUp = this.lootService.awardKill(event.xp, event.gold);
          if (leveledUp) {
            this.entity.healHero(this.entity.heroMaxHp());
            // A recruit draft comes first when a party slot is unlocked, then augments.
            if (this.party.canRecruit()) this.enterRecruitDraft();
            else this.enterDraft();
          }
          break;
        }
        case 'heroDamaged': {
          this.entity.damageHero(event.damage);
          if (this.entity.heroHp() <= 0) this.triggerGameOver();
          break;
        }
        case 'heroHealed': {
          this.entity.healHero(event.amount);
          break;
        }
        case 'allyDamaged': {
          this.party.damageMember(event.memberId, event.damage);
          break;
        }
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.pixiEngine.init(this.canvasEl().nativeElement, this.gameState.captainClass());
    this.beginGame();
  }

  ngOnDestroy(): void {
    this.waveService.reset();
    this.augmentService.reset();
    this.entity.reset();
    this.gameState.reset();
    this.party.reset();
    this.pixiEngine.destroy();
  }

  private enterRecruitDraft(): void {
    this.recruitOptions.set(this.party.generateRecruitOptions(3));
    this.gameState.setPhase('recruit');
    this.pixiEngine.pause();
    this.waveService.stop();
  }

  /** After picking an ally, continue into the augment draft (still paused). */
  protected onRecruitChosen(cls: PlayerClass): void {
    this.party.recruitClass(cls);
    this.enterDraft();
  }

  private beginGame(): void {
    this.gameState.setPhase('playing');
    this.pixiEngine.startGame();
    this.waveService.start();
  }

  private enterDraft(): void {
    this.gameState.setPhase('draft');
    this.pixiEngine.pause();
    this.waveService.stop();
  }

  private triggerGameOver(): void {
    this.gameState.setPhase('gameover');
    this.pixiEngine.pause();
    this.waveService.stop();
  }

  protected onAugmentChosen(augment: Augment): void {
    this.augmentService.addAugment(augment);
    // Captain stats recompute via the computed signal; party members need a nudge.
    this.party.applyAugments();
    this.gameState.setPhase('playing');
    this.pixiEngine.resume();
    this.waveService.start();
  }

  private applyVampiricEffect(): void {
    const augments = this.augmentService.activeAugments();
    let healAmount = 0;
    for (const aug of augments) {
      if (aug.specialEffect === 'vampiric2') healAmount += 5;
      else if (aug.specialEffect === 'vampiric') healAmount += 2;
    }
    if (healAmount > 0) this.entity.healHero(healAmount);
  }
}
