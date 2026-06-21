import { Container, Graphics } from 'pixi.js';
import { HERO_WIDTH, HERO_HEIGHT } from '../../shared/types/game-constants';
import { type AssetLoaderService } from '../assets/asset-loader.service';
import { CharacterSprite } from '../assets/character-sprite';
import { type AnimationName, type CharacterDef } from '../assets/sprite-manifest';

/** The container sits at the hero centre; feet rest this far below it. */
const FEET_OFFSET_Y = HERO_HEIGHT / 2;

export class HeroRenderer {
  readonly container: Container;
  private readonly char: CharacterSprite;
  private readonly hpBarBg: Graphics;
  private readonly hpBarFg: Graphics;
  private readonly attackIndicator: Graphics;

  private flashTimer = 0;

  constructor(stage: Container, loader: AssetLoaderService, def: CharacterDef) {
    this.container = new Container();

    // Hero faces right (enemies approach from the right). Default = run, so the
    // legs move in step with the scrolling ground.
    this.char = new CharacterSprite(loader, def, false);
    this.char.sprite.y = FEET_OFFSET_Y;

    const barY = FEET_OFFSET_Y - this.char.displayHeight * def.anchorY + 6;

    this.attackIndicator = new Graphics();
    this.attackIndicator.visible = false;

    this.hpBarBg = new Graphics();
    this.hpBarBg.rect(-HERO_WIDTH / 2, barY, HERO_WIDTH, 7).fill({ color: 0x222222 });

    this.hpBarFg = new Graphics();
    this.hpBarFg.rect(0, barY, HERO_WIDTH, 7).fill({ color: 0x4caf50 });
    this.hpBarFg.x = -HERO_WIDTH / 2;

    this.container.addChild(this.attackIndicator);
    this.container.addChild(this.char.sprite);
    this.container.addChild(this.hpBarBg);
    this.container.addChild(this.hpBarFg);

    stage.addChild(this.container);
  }

  updateHp(hp: number, maxHp: number): void {
    const ratio = Math.max(0, hp / maxHp);
    this.hpBarFg.scale.x = ratio;
    this.hpBarFg.tint = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xffc107 : 0xf44336;
  }

  /** Called when the hero fires: brief range indicator (the swing is state-driven). */
  showAttackFlash(attackRange: number): void {
    this.attackIndicator.clear();
    this.attackIndicator
      .circle(0, 0, attackRange)
      .fill({ color: 0xffffff, alpha: 0.04 })
      .stroke({ color: 0x82b1ff, width: 1, alpha: 0.3 });
    this.attackIndicator.visible = true;
    this.flashTimer = 0.08;
  }

  update(deltaSeconds: number): void {
    if (this.flashTimer > 0) {
      this.flashTimer -= deltaSeconds;
      if (this.flashTimer <= 0) {
        this.attackIndicator.visible = false;
      }
    }
  }

  /** Horizontal lunge offset applied to the body during a melee strike. */
  setLungeOffset(px: number): void {
    this.char.sprite.x = px;
  }

  /** Drive the body animation: run (advancing), attack (engaged), idle (no target). */
  setAnimState(state: AnimationName): void {
    this.char.play(state, state === 'attack');
  }

  /** Freeze/resume the sprite animation when the game pauses (draft/game over). */
  setAnimationPaused(paused: boolean): void {
    if (paused) this.char.stop();
    else this.char.resume();
  }

  /** Red damage flash on taking a hit. */
  flash(): void {
    this.char.flash();
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
