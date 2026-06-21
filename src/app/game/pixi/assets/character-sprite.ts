import { AnimatedSprite, Texture } from 'pixi.js';
import { type AssetLoaderService } from './asset-loader.service';
import { type AnimationName, type CharacterDef } from './sprite-manifest';

/** AnimatedSprite advances by `animationSpeed` per shared-ticker tick (~60fps). */
const TICK_FPS = 60;

/**
 * Wraps a PixiJS `AnimatedSprite` with the character's idle/run/attack frame
 * sets and the logic to switch between them. Facing is controlled by the sign
 * of `scale.x` (pack art faces right by default).
 */
export class CharacterSprite {
  readonly sprite: AnimatedSprite;
  /** Run-frame display height (px) after scaling — used to place HP bars. */
  readonly displayHeight: number;

  private readonly def: CharacterDef;
  private readonly frames: Record<AnimationName, Texture[]>;
  private current: AnimationName = 'run';
  private currentLooped = true;

  constructor(loader: AssetLoaderService, def: CharacterDef, facingLeft: boolean) {
    this.def = def;

    const idle = loader.getFrames(def.key, 'idle') ?? [Texture.EMPTY];
    const run = loader.getFrames(def.key, 'run') ?? idle;
    const attack = loader.getFrames(def.key, 'attack') ?? run;
    this.frames = { idle, run, attack };

    this.sprite = new AnimatedSprite(run);
    this.sprite.anchor.set(0.5, def.anchorY);
    const s = def.scale;
    this.sprite.scale.set(facingLeft ? -s : s, s);

    this.applyTiming('run', true);
    this.sprite.play();

    this.displayHeight = def.animations.run.frameSize * s;
  }

  private applyTiming(name: AnimationName, loop: boolean): void {
    this.sprite.animationSpeed = this.def.animations[name].fps / TICK_FPS;
    this.sprite.loop = loop;
  }

  /**
   * Switch to a looping animation. No-op if already playing it, so calling this
   * every frame from the game loop is cheap and won't reset the cycle.
   */
  play(name: AnimationName, forceLoop = false): void {
    const loop = forceLoop || this.def.animations[name].loop;
    if (this.current === name && this.currentLooped === loop) return;
    this.current = name;
    this.currentLooped = loop;
    this.sprite.onComplete = undefined;
    this.sprite.textures = this.frames[name];
    this.applyTiming(name, loop);
    this.sprite.gotoAndPlay(0);
  }

  /**
   * Play the looping attack animation timed to the unit's attack speed — one
   * full swing cycle takes ~1/attacksPerSecond, so faster attackers visibly
   * swing faster. Cheap to call every frame (only the speed is updated once it's
   * already playing, so the cycle isn't reset).
   */
  playAttack(attacksPerSecond: number): void {
    const frames = this.def.animations.attack.frameCount;
    const animationSpeed = (frames * Math.max(0.05, attacksPerSecond)) / TICK_FPS;

    if (this.current === 'attack' && this.currentLooped) {
      this.sprite.animationSpeed = animationSpeed;
      return;
    }
    this.current = 'attack';
    this.currentLooped = true;
    this.sprite.onComplete = undefined;
    this.sprite.textures = this.frames.attack;
    this.sprite.loop = true;
    this.sprite.animationSpeed = animationSpeed;
    this.sprite.gotoAndPlay(0);
  }

  set tint(value: number) {
    this.sprite.tint = value;
  }

  /** Brief red damage flash; safe if the sprite is destroyed before it resets. */
  flash(): void {
    this.sprite.tint = 0xff5252;
    setTimeout(() => {
      if (!this.sprite.destroyed) this.sprite.tint = 0xffffff;
    }, 120);
  }

  stop(): void {
    this.sprite.stop();
  }

  resume(): void {
    this.sprite.play();
  }
}
