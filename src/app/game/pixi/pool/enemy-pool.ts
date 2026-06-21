import { Container, Graphics, Text } from 'pixi.js';
import { type Enemy, type EnemyType } from '../../shared/models/enemy.model';
import { HERO_HEIGHT } from '../../shared/types/game-constants';
import { type AssetLoaderService } from '../assets/asset-loader.service';
import { CharacterSprite } from '../assets/character-sprite';
import { ENEMY_CHARACTERS } from '../assets/sprite-manifest';

/** Containers sit at the enemy centre (= hero Y); feet rest this far below. */
const FEET_OFFSET_Y = HERO_HEIGHT / 2;

export interface PixiEnemyObject {
  id: string;
  type: EnemyType;
  container: Container;
  /** Animated character sprite; rebuilt only when the slot's type changes. */
  char: CharacterSprite | null;
  charKey: string;
  hpBarBg: Graphics;
  hpBarFg: Graphics;
  nameText: Text;
  hp: number;
  maxHp: number;
  attack: number;
  attackSpeed: number;
  attackRange: number;
  attackCooldown: number;
  moveSpeed: number;
  xpValue: number;
  goldValue: number;
  halfW: number;
  halfH: number;
  /** Current melee lunge offset (px) applied to the body sprite. */
  lunge: number;
  alive: boolean;
}

const POOL_SIZE = 60;

export class EnemyPool {
  private readonly pool: PixiEnemyObject[] = [];
  private readonly stage: Container;
  private readonly loader: AssetLoaderService;

  constructor(stage: Container, loader: AssetLoaderService) {
    this.stage = stage;
    this.loader = loader;
    this.preallocate();
  }

  private preallocate(): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const obj = this.createSlot();
      obj.container.visible = false;
      this.stage.addChild(obj.container);
      this.pool.push(obj);
    }
  }

  private createSlot(): PixiEnemyObject {
    const container = new Container();
    const hpBarBg = new Graphics();
    const hpBarFg = new Graphics();
    const nameText = new Text({ text: '', style: { fill: 0xffffff, fontSize: 10, fontWeight: 'bold' } });
    nameText.anchor.set(0.5, 1);

    // Sprite is inserted at index 0 (behind the bars) on first acquire.
    container.addChild(hpBarBg);
    container.addChild(hpBarFg);
    container.addChild(nameText);

    return {
      id: '',
      type: 'goblin',
      container,
      char: null,
      charKey: '',
      hpBarBg,
      hpBarFg,
      nameText,
      hp: 0,
      maxHp: 0,
      attack: 0,
      attackSpeed: 1,
      attackRange: 0,
      attackCooldown: 0,
      moveSpeed: 0,
      xpValue: 0,
      goldValue: 0,
      halfW: 0,
      halfH: 0,
      lunge: 0,
      alive: false,
    };
  }

  acquire(enemy: Enemy, spawnX: number, spawnY: number): PixiEnemyObject | null {
    const slot = this.pool.find(p => !p.alive);
    if (!slot) return null;

    const def = ENEMY_CHARACTERS[enemy.type];

    // Reuse the sprite if the slot already holds this character; otherwise
    // rebuild it (enemies face left, toward the hero).
    let char: CharacterSprite;
    if (slot.charKey !== def.key || !slot.char) {
      slot.char?.sprite.destroy();
      char = new CharacterSprite(this.loader, def, true);
      char.sprite.y = FEET_OFFSET_Y;
      slot.container.addChildAt(char.sprite, 0);
      slot.char = char;
      slot.charKey = def.key;
    } else {
      char = slot.char;
      char.play('run');
      char.resume();
    }
    char.tint = 0xffffff;
    char.sprite.x = 0;
    slot.lunge = 0;

    slot.id = enemy.id;
    slot.type = enemy.type;
    slot.hp = enemy.hp;
    slot.maxHp = enemy.maxHp;
    slot.attack = enemy.attack;
    slot.attackSpeed = enemy.attackSpeed;
    slot.attackRange = enemy.attackRange;
    slot.attackCooldown = 1 / enemy.attackSpeed;
    slot.moveSpeed = enemy.moveSpeed;
    slot.xpValue = enemy.xpValue;
    slot.goldValue = enemy.goldValue;
    slot.halfW = char.displayHeight * 0.5;
    slot.halfH = char.displayHeight * 0.5;
    slot.alive = true;

    // Bars/name sit just below the top of the sprite frame.
    const barW = enemy.width;
    const barY = FEET_OFFSET_Y - char.displayHeight * def.anchorY + 6;

    slot.hpBarBg.clear();
    slot.hpBarBg.rect(-barW / 2, barY, barW, 6).fill({ color: 0x222222 });

    slot.hpBarFg.clear();
    slot.hpBarFg.rect(0, barY, barW, 6).fill({ color: 0x4caf50 });
    slot.hpBarFg.x = -barW / 2;
    slot.hpBarFg.scale.x = 1;
    slot.hpBarFg.tint = 0x4caf50;

    slot.nameText.text = enemy.type.toUpperCase();
    slot.nameText.y = barY - 4;

    slot.container.x = spawnX;
    slot.container.y = spawnY;
    slot.container.visible = true;

    return slot;
  }

  release(id: string): void {
    const slot = this.pool.find(p => p.id === id);
    if (slot) {
      slot.alive = false;
      slot.container.visible = false;
      slot.char?.stop();
    }
  }

  getActive(): PixiEnemyObject[] {
    return this.pool.filter(p => p.alive);
  }

  /** Freeze/resume animation of all active enemies when the game pauses. */
  setAnimationPaused(paused: boolean): void {
    for (const slot of this.getActive()) {
      if (paused) slot.char?.stop();
      else slot.char?.resume();
    }
  }

  /** Charging toward the hero — looping run cycle. */
  setMoving(slot: PixiEnemyObject): void {
    slot.char?.play('run');
  }

  /** Stopped at melee range — attack cycle timed to the enemy's attack speed. */
  setAttacking(slot: PixiEnemyObject): void {
    slot.char?.playAttack(slot.attackSpeed);
  }

  updateHpBar(slot: PixiEnemyObject): void {
    const ratio = slot.hp / slot.maxHp;
    slot.hpBarFg.scale.x = Math.max(0, ratio);
    slot.hpBarFg.tint = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xffc107 : 0xf44336;
  }

  destroy(): void {
    for (const slot of this.pool) {
      slot.container.destroy({ children: true });
    }
    this.pool.length = 0;
  }
}
