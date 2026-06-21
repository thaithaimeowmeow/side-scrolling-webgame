import { Injectable, inject } from '@angular/core';
import { Application, Container, Graphics } from 'pixi.js';
import { Subject } from 'rxjs';

import { CombatLogicService } from '../../core/combat/combat-logic.service';
import { type HeroStats, BASE_HERO_STATS } from '../../shared/models/hero.model';
import { type Enemy } from '../../shared/models/enemy.model';
import { type GameEvent } from '../../shared/types/game-event.type';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  HERO_X,
  HERO_Y_DEFAULT,
  HERO_HEIGHT,
  ENEMY_SPAWN_X,
  RANGED_ATTACK_THRESHOLD,
} from '../../shared/types/game-constants';

import { BackgroundRenderer } from '../renderer/background-renderer';
import { HeroRenderer } from '../renderer/hero-renderer';
import { EnemyPool, type PixiEnemyObject } from '../pool/enemy-pool';
import { FloatingTextSystem } from '../systems/floating-text.system';
import { ProjectileSystem } from '../systems/projectile.system';
import { AssetLoaderService } from '../assets/asset-loader.service';
import { CharacterSprite } from '../assets/character-sprite';
import { CLASS_CHARACTERS } from '../assets/sprite-manifest';
import { type AnimationName } from '../assets/sprite-manifest';
import { type PlayerClass, type UnitRow } from '../../shared/models/player-class.model';

/** Container origin sits at the character centre; feet rest this far below. */
const FEET_OFFSET_Y = HERO_HEIGHT / 2;

/**
 * Allies stage behind the front then run forward to engage (like enemies march
 * in). Resting home = HERO_X − STAGE_BASE − range·FACTOR (ranged hang further
 * back). They advance toward the nearest settled enemy up to FORWARD_MAX_OFFSET
 * past HERO_X — short-range units run all the way up, ranged stop in range.
 */
const STAGE_BASE = 120;
const STAGE_RANGE_FACTOR = 0.25;
const STAGE_MIN_X = 40;
/** Allies may advance up to this far past HERO_X to reach far-settling enemies. */
const FORWARD_MAX_OFFSET = 250;
/** Per-frame translation above this counts as "moving" (run anim vs attack/idle). */
const MOVE_EPSILON = 0.3;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Melee strike: how far a unit's body pops toward its target, and how fast it eases back. */
const LUNGE_DIST = 16;
const LUNGE_RETURN = 170; // px/s
const ALLY_PROJECTILE_SPEED = 820;
const ENEMY_PROJECTILE_SPEED = 620;
const ALLY_PROJECTILE_COLOR = 0x8be9ff;
const ENEMY_PROJECTILE_COLOR = 0xff6b6b;
/** Projectiles fly at roughly chest height along the combat line. */
const PROJECTILE_Y = HERO_Y_DEFAULT - 18;

function isRanged(range: number): boolean {
  return range >= RANGED_ATTACK_THRESHOLD;
}

/** Read-only view of an Angular-owned party member that the engine renders. */
export interface PartyMemberView {
  id: number;
  cls: PlayerClass;
  row: UnitRow;
  hp: number;
  maxHp: number;
  stats: HeroStats;
}

/** Engine-side render state for a party member (driven by syncParty). */
interface PartySprite {
  id: number;
  row: UnitRow;
  char: CharacterSprite;
  container: Container;
  stats: HeroStats;
  /** Current screen X. */
  x: number;
  /** Current melee lunge offset (px) applied to the body sprite. */
  lunge: number;
  hpBarFg: Graphics;
  attackIndicator: Graphics;
  flashTimer: number;
  attackCooldown: number;
}

@Injectable({ providedIn: 'root' })
export class PixiEngineService {
  private readonly combatLogic = inject(CombatLogicService);
  private readonly assetLoader = inject(AssetLoaderService);

  readonly events$ = new Subject<GameEvent>();

  private app: Application | null = null;
  private bgRenderer: BackgroundRenderer | null = null;
  private heroRenderer: HeroRenderer | null = null;
  private enemyPool: EnemyPool | null = null;
  private floatingText: FloatingTextSystem | null = null;
  private projectiles: ProjectileSystem | null = null;
  private partyLayer: Container | null = null;
  private party: PartySprite[] = [];

  private heroStats: HeroStats = { ...BASE_HERO_STATS };
  private heroAttackCooldown = 0;
  /** Hero's current screen X (it advances from HERO_X to reach stragglers). */
  private heroX = HERO_X;
  /** Hero's current melee lunge offset (px). */
  private heroLunge = 0;
  private regenAccumulator = 0;
  private eventQueue: GameEvent[] = [];
  private running = false;

  async init(canvas: HTMLCanvasElement, captainClass: PlayerClass): Promise<void> {
    this.app = new Application();
    await this.app.init({
      canvas,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      backgroundColor: 0x0d0d1e,
      antialias: false,
      // Fixed 1280x720 backing buffer at resolution 1; the canvas is scaled to
      // the chosen view size purely via CSS (image-rendering: pixelated keeps
      // the pixel art crisp). autoDensity is off so it never overrides that CSS.
      resolution: 1,
      autoDensity: false,
    });

    // Layer order: background → enemies → party → hero → projectiles → UI
    const bgLayer = new Container();
    const enemyLayer = new Container();
    const partyLayer = new Container();
    const heroLayer = new Container();
    const projectileLayer = new Container();
    const uiLayer = new Container();

    this.app.stage.addChild(bgLayer);
    this.app.stage.addChild(enemyLayer);
    this.app.stage.addChild(partyLayer);
    this.app.stage.addChild(heroLayer);
    this.app.stage.addChild(projectileLayer);
    this.app.stage.addChild(uiLayer);

    // Sprite frames must be sliced before any renderer that consumes them.
    await this.assetLoader.loadAll();

    this.bgRenderer = new BackgroundRenderer(bgLayer);
    this.heroRenderer = new HeroRenderer(heroLayer, this.assetLoader, CLASS_CHARACTERS[captainClass]);
    this.enemyPool = new EnemyPool(enemyLayer, this.assetLoader);
    this.floatingText = new FloatingTextSystem(uiLayer);
    this.projectiles = new ProjectileSystem(projectileLayer);
    this.partyLayer = partyLayer;

    this.heroRenderer.container.x = HERO_X;
    this.heroRenderer.container.y = HERO_Y_DEFAULT;

    this.app.ticker.add(ticker => {
      if (!this.running) return;
      const dt = ticker.deltaMS / 1000;
      this.update(dt);
    });
  }

  startGame(): void {
    this.running = true;
    this.heroAttackCooldown = 0;
    this.heroX = HERO_X;
    this.heroLunge = 0;
    this.regenAccumulator = 0;
  }

  pause(): void {
    this.running = false;
    // Freeze sprite animations too — AnimatedSprite runs on the shared ticker,
    // independent of our `running` flag, so it must be stopped explicitly.
    this.heroRenderer?.setAnimationPaused(true);
    this.enemyPool?.setAnimationPaused(true);
    for (const m of this.party) m.char.stop();
  }

  resume(): void {
    this.running = true;
    this.heroRenderer?.setAnimationPaused(false);
    this.enemyPool?.setAnimationPaused(false);
    for (const m of this.party) m.char.resume();
  }

  /**
   * Reconcile the rendered party with the Angular-owned roster: spawn sprites
   * for new members, drop sprites for the fallen, and refresh stats + HP bars.
   */
  syncParty(members: readonly PartyMemberView[]): void {
    if (!this.partyLayer) return;

    const live = new Set<number>();
    for (const view of members) {
      live.add(view.id);
      let sprite = this.party.find(p => p.id === view.id);
      if (!sprite) {
        const created = this.createPartySprite(view);
        if (!created) continue;
        sprite = created;
      }
      sprite.stats = view.stats;
      const ratio = view.maxHp > 0 ? Math.max(0, view.hp / view.maxHp) : 0;
      sprite.hpBarFg.scale.x = ratio;
      sprite.hpBarFg.tint = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xffc107 : 0xf44336;
    }

    for (const sprite of [...this.party]) {
      if (!live.has(sprite.id)) {
        sprite.container.destroy({ children: true });
        this.party = this.party.filter(p => p !== sprite);
      }
    }
  }

  /** Resting position behind the front; ranged stage further back than melee. */
  private homeForRange(range: number): number {
    return clamp(HERO_X - STAGE_BASE - range * STAGE_RANGE_FACTOR, STAGE_MIN_X, HERO_X - 40);
  }

  /**
   * Run toward the enemy and hold + attack the instant it's within range — both
   * sides close the gap and meet (the enemy stops at the front ally, so we never
   * overshoot or get passed). Falls back to the staging home when no enemy. Units
   * only ever advance or hold here, never retreat — so no walk-back.
   */
  private engageGoal(currentX: number, home: number, range: number, nearest: PixiEnemyObject | null): number {
    if (!nearest) return home;
    if (Math.abs(nearest.container.x - currentX) <= range) return currentX; // in range → hold & attack
    return clamp(nearest.container.x - range, home, HERO_X + FORWARD_MAX_OFFSET);
  }

  /** run while advancing, attack while engaged, idle only when nothing's in range. */
  private animState(x: number, range: number, moved: boolean): AnimationName {
    if (moved) return 'run';
    return this.acquireTarget(x, range) ? 'attack' : 'idle';
  }

  private updatePositions(dt: number): void {
    const nearest = this.nearestEnemy();

    const heroGoal = this.engageGoal(this.heroX, this.homeForRange(this.heroStats.attackRange), this.heroStats.attackRange, nearest);
    const prevHeroX = this.heroX;
    this.heroX = this.stepToward(this.heroX, heroGoal, this.heroStats.moveSpeed, dt);
    this.heroLunge = this.stepToward(this.heroLunge, 0, LUNGE_RETURN, dt);
    if (this.heroRenderer) {
      this.heroRenderer.container.x = this.heroX;
      this.heroRenderer.setLungeOffset(this.heroLunge);
      this.heroRenderer.setAnimState(
        this.animState(this.heroX, this.heroStats.attackRange, Math.abs(this.heroX - prevHeroX) > MOVE_EPSILON),
      );
    }

    for (const m of this.party) {
      const goal = this.engageGoal(m.x, this.homeForRange(m.stats.attackRange), m.stats.attackRange, nearest);
      const prevX = m.x;
      m.x = this.stepToward(m.x, goal, m.stats.moveSpeed, dt);
      m.container.x = m.x;
      m.lunge = this.stepToward(m.lunge, 0, LUNGE_RETURN, dt);
      m.char.sprite.x = m.lunge;
      const state = this.animState(m.x, m.stats.attackRange, Math.abs(m.x - prevX) > MOVE_EPSILON);
      m.char.play(state, state === 'attack');
    }
  }

  private stepToward(cur: number, goal: number, speed: number, dt: number): number {
    const delta = goal - cur;
    const step = speed * dt;
    return Math.abs(delta) <= step ? goal : cur + Math.sign(delta) * step;
  }

  /** Frontmost (closest) active enemy, or null if none. */
  private nearestEnemy(): PixiEnemyObject | null {
    if (!this.enemyPool) return null;
    let min = Infinity;
    let nearest: PixiEnemyObject | null = null;
    for (const enemy of this.enemyPool.getActive()) {
      if (enemy.container.x < min) {
        min = enemy.container.x;
        nearest = enemy;
      }
    }
    return nearest;
  }

  private createPartySprite(view: PartyMemberView): PartySprite | null {
    if (!this.partyLayer) return null;

    const def = CLASS_CHARACTERS[view.cls];
    const char = new CharacterSprite(this.assetLoader, def, false);
    char.sprite.y = FEET_OFFSET_Y;

    const barWidth = 40;
    const barY = FEET_OFFSET_Y - char.displayHeight * def.anchorY + 6;
    const hpBarBg = new Graphics();
    hpBarBg.rect(-barWidth / 2, barY, barWidth, 5).fill({ color: 0x222222 });
    const hpBarFg = new Graphics();
    hpBarFg.rect(0, barY, barWidth, 5).fill({ color: 0x4caf50 });
    hpBarFg.x = -barWidth / 2;

    // Attack-range ring, flashed when this member fires (behind the sprite).
    const attackIndicator = new Graphics();
    attackIndicator.visible = false;

    // Stands on the combat line; updatePositions() drives the final x from range.
    const container = new Container();
    container.x = HERO_X;
    container.y = HERO_Y_DEFAULT;
    container.addChild(attackIndicator);
    container.addChild(char.sprite);
    container.addChild(hpBarBg);
    container.addChild(hpBarFg);
    this.partyLayer.addChild(container);

    const sprite: PartySprite = {
      id: view.id,
      row: view.row,
      char,
      container,
      stats: { ...view.stats },
      x: HERO_X,
      lunge: 0,
      hpBarFg,
      attackIndicator,
      flashTimer: 0,
      attackCooldown: 0,
    };
    this.party.push(sprite);
    return sprite;
  }

  updateHeroStats(stats: HeroStats): void {
    this.heroStats = stats;
  }

  updateHeroHp(hp: number, maxHp: number): void {
    this.heroRenderer?.updateHp(hp, maxHp);
  }

  addEnemy(enemy: Enemy): void {
    if (!this.enemyPool) return;
    this.enemyPool.acquire(enemy, ENEMY_SPAWN_X, HERO_Y_DEFAULT);
  }

  removeEnemy(id: string): void {
    this.enemyPool?.release(id);
  }

  destroy(): void {
    this.running = false;
    for (const member of this.party) member.container.destroy({ children: true });
    this.party = [];
    this.bgRenderer?.destroy();
    this.heroRenderer?.destroy();
    this.enemyPool?.destroy();
    this.floatingText?.destroy();
    this.projectiles?.destroy();
    this.app?.destroy(false, { children: true });
    this.app = null;
    this.bgRenderer = null;
    this.heroRenderer = null;
    this.enemyPool = null;
    this.floatingText = null;
    this.projectiles = null;
    this.partyLayer = null;
    this.eventQueue = [];
  }

  private update(dt: number): void {
    const marching = this.isMarching();
    const scrollPx = marching ? this.heroStats.moveSpeed * dt : 0;

    if (marching) {
      this.march(scrollPx);
    } else {
      this.moveEnemies(dt);
      this.updatePositions(dt);
      this.heroAttack(dt);
      this.partyAttacks(dt);
      this.enemyAttacks(dt);
    }

    this.handleRegen(dt);
    this.projectiles?.update(dt);
    this.bgRenderer?.update(scrollPx);
    this.heroRenderer?.update(dt);
    this.floatingText?.update(dt);
    this.flushEvents();
  }

  /** Frontmost ally (hero or party) and its attack range — what enemies advance toward. */
  private frontAlly(): { x: number; range: number } {
    let x = this.heroX;
    let range = this.heroStats.attackRange;
    for (const m of this.party) {
      if (m.x > x) {
        x = m.x;
        range = m.stats.attackRange;
      }
    }
    return { x, range };
  }

  /**
   * Keep marching until an enemy is actually within the front ally's attack
   * range — the party walks the whole way and only stops to fight on contact
   * (no standing around at a detection radius waiting for the enemy to arrive).
   */
  private isMarching(): boolean {
    const nearest = this.nearestEnemy();
    if (nearest === null) return true;
    const front = this.frontAlly();
    return nearest.container.x - front.x > front.range;
  }

  /**
   * Advance the stage: the world (background + enemies) slides toward the party
   * at the hero's move speed, the party plays its run cycle, and progress is
   * reported to Angular. No combat happens while marching.
   */
  private march(scrollPx: number): void {
    if (this.enemyPool) {
      for (const enemy of this.enemyPool.getActive()) {
        enemy.container.x -= scrollPx;
        this.enemyPool.setMoving(enemy);
        if (enemy.char) enemy.char.sprite.x = 0;
        enemy.lunge = 0;
      }
    }

    this.heroLunge = 0;
    this.heroRenderer?.setLungeOffset(0);
    this.heroRenderer?.setAnimState('run');
    for (const m of this.party) {
      m.lunge = 0;
      m.char.sprite.x = 0;
      m.char.play('run');
    }
  }

  private moveEnemies(dt: number): void {
    if (!this.enemyPool) return;
    const front = this.frontAlly().x;
    for (const enemy of this.enemyPool.getActive()) {
      const gap = enemy.container.x - front;
      if (gap > enemy.attackRange) {
        enemy.container.x -= enemy.moveSpeed * dt;
        this.enemyPool.setMoving(enemy);
      } else {
        this.enemyPool.setAttacking(enemy);
      }
      // Ease the melee lunge back to rest (enemies lunge toward the allies, i.e. -x).
      enemy.lunge = this.stepToward(enemy.lunge, 0, LUNGE_RETURN, dt);
      if (enemy.char) enemy.char.sprite.x = enemy.lunge;
      if (enemy.container.x < -120) {
        this.killEnemy(enemy.id, false);
      }
    }
  }

  private heroAttack(dt: number): void {
    this.heroAttackCooldown -= dt;
    if (this.heroAttackCooldown > 0) return;

    const target = this.acquireTarget(this.heroX, this.heroStats.attackRange);
    if (!target) return; // hold the cooldown ready until something is in range

    const result = this.combatLogic.calculateDamage(this.heroStats);
    this.heroRenderer?.showAttackFlash(this.heroStats.attackRange);

    if (isRanged(this.heroStats.attackRange)) {
      this.spawnAllyProjectile(this.heroX, target, result.damage, result.isCrit);
    } else {
      this.heroLunge = LUNGE_DIST;
      this.applyDamageToEnemy(target, result.damage, result.isCrit);
    }
    this.heroAttackCooldown = 1 / this.heroStats.attackSpeed;
  }

  private partyAttacks(dt: number): void {
    for (const member of this.party) {
      if (member.flashTimer > 0) {
        member.flashTimer -= dt;
        if (member.flashTimer <= 0) member.attackIndicator.visible = false;
      }
      member.attackCooldown -= dt;
      if (member.attackCooldown > 0) continue;

      const target = this.acquireTarget(member.x, member.stats.attackRange);
      if (!target) continue;

      const result = this.combatLogic.calculateDamage(member.stats);
      this.showPartyAttackRange(member);

      if (isRanged(member.stats.attackRange)) {
        this.spawnAllyProjectile(member.x, target, result.damage, result.isCrit);
      } else {
        member.lunge = LUNGE_DIST;
        this.applyDamageToEnemy(target, result.damage, result.isCrit);
      }
      member.attackCooldown = 1 / member.stats.attackSpeed;
    }
  }

  /** Briefly draw a member's attack-range ring (cyan, to distinguish from the hero). */
  private showPartyAttackRange(member: PartySprite): void {
    member.attackIndicator.clear();
    member.attackIndicator
      .circle(0, 0, member.stats.attackRange)
      .fill({ color: 0xffffff, alpha: 0.03 })
      .stroke({ color: 0x6ee7ff, width: 1, alpha: 0.28 });
    member.attackIndicator.visible = true;
    member.flashTimer = 0.1;
  }

  /** Nearest active enemy within `range` of `originX` (horizontal distance). */
  private acquireTarget(originX: number, range: number): ReturnType<EnemyPool['getActive']>[number] | null {
    if (!this.enemyPool) return null;
    let nearestDist = Infinity;
    let target: ReturnType<EnemyPool['getActive']>[number] | null = null;
    for (const enemy of this.enemyPool.getActive()) {
      const dx = Math.abs(enemy.container.x - originX);
      if (dx <= range && dx < nearestDist) {
        nearestDist = dx;
        target = enemy;
      }
    }
    return target;
  }

  private applyDamageToEnemy(
    target: ReturnType<EnemyPool['getActive']>[number],
    damage: number,
    isCrit: boolean,
  ): void {
    if (!this.enemyPool) return;
    target.hp -= damage;
    this.enemyPool.updateHpBar(target);
    this.floatingText?.spawn(damage, isCrit, target.container.x, target.container.y - target.halfH - 20);
    if (target.hp <= 0) {
      this.killEnemy(target.id, true);
    }
  }

  /** Fire a bolt at the target enemy; damage lands when it arrives (if still alive). */
  private spawnAllyProjectile(
    fromX: number,
    target: ReturnType<EnemyPool['getActive']>[number],
    damage: number,
    isCrit: boolean,
  ): void {
    const targetId = target.id;
    const resolve = (): void => {
      const enemy = this.enemyPool?.getActive().find(e => e.id === targetId);
      if (enemy) this.applyDamageToEnemy(enemy, damage, isCrit);
    };
    if (!this.projectiles) {
      resolve();
      return;
    }
    this.projectiles.spawn(
      fromX,
      PROJECTILE_Y,
      target.container.x,
      target.container.y - target.halfH,
      ALLY_PROJECTILE_SPEED,
      ALLY_PROJECTILE_COLOR,
      resolve,
    );
  }

  private enemyAttacks(dt: number): void {
    if (!this.enemyPool) return;
    const front = this.frontAlly().x;
    for (const enemy of this.enemyPool.getActive()) {
      const gap = enemy.container.x - front;
      if (gap <= enemy.attackRange) {
        enemy.attackCooldown -= dt;
        if (enemy.attackCooldown <= 0) {
          enemy.attackCooldown = 1 / enemy.attackSpeed;
          if (isRanged(enemy.attackRange)) {
            this.enemyRangedAttack(enemy);
          } else {
            enemy.lunge = -LUNGE_DIST;
            this.dealEnemyDamage(enemy.attack);
          }
        }
      }
    }
  }

  /** Ranged enemy fires a bolt at a random ally; damage lands on arrival. */
  private enemyRangedAttack(enemy: ReturnType<EnemyPool['getActive']>[number]): void {
    const fromX = enemy.container.x;
    const target = Math.floor(Math.random() * (this.party.length + 1));

    if (target >= this.party.length) {
      const netDmg = this.combatLogic.applyDefense(enemy.attack, this.heroStats.defense);
      this.spawnEnemyProjectile(fromX, this.heroX, () => {
        this.heroRenderer?.flash();
        this.eventQueue.push({ type: 'heroDamaged', damage: netDmg });
      });
    } else {
      const member = this.party[target];
      const id = member.id;
      const netDmg = this.combatLogic.applyDefense(enemy.attack, member.stats.defense);
      this.spawnEnemyProjectile(fromX, member.x, () => {
        this.party.find(p => p.id === id)?.char.flash();
        this.eventQueue.push({ type: 'allyDamaged', memberId: id, damage: netDmg });
      });
    }
  }

  private spawnEnemyProjectile(fromX: number, toX: number, resolve: () => void): void {
    if (!this.projectiles) {
      resolve();
      return;
    }
    this.projectiles.spawn(fromX, PROJECTILE_Y, toX, PROJECTILE_Y, ENEMY_PROJECTILE_SPEED, ENEMY_PROJECTILE_COLOR, resolve);
  }

  /**
   * Enemy melee hits a random ally — the hero or any living party member. Damage
   * to a member is reported to Angular (the source of truth), which lowers its
   * HP and removes it if it falls; the bar refreshes on the next syncParty.
   */
  private dealEnemyDamage(rawAttack: number): void {
    const target = Math.floor(Math.random() * (this.party.length + 1));
    if (target >= this.party.length) {
      const netDmg = this.combatLogic.applyDefense(rawAttack, this.heroStats.defense);
      this.heroRenderer?.flash();
      this.eventQueue.push({ type: 'heroDamaged', damage: netDmg });
    } else {
      const member = this.party[target];
      const netDmg = this.combatLogic.applyDefense(rawAttack, member.stats.defense);
      member.char.flash();
      this.floatingText?.spawn(netDmg, false, member.container.x, member.container.y - 30);
      this.eventQueue.push({ type: 'allyDamaged', memberId: member.id, damage: netDmg });
    }
  }

  private handleRegen(dt: number): void {
    if (this.heroStats.regenPerSecond <= 0) return;
    this.regenAccumulator += dt;
    if (this.regenAccumulator >= 1) {
      this.regenAccumulator -= 1;
      const amount = Math.round(this.heroStats.regenPerSecond);
      this.floatingText?.spawnHeal(amount, HERO_X, HERO_Y_DEFAULT - HERO_HEIGHT / 2 - 30);
      this.eventQueue.push({ type: 'heroHealed', amount });
    }
  }

  private killEnemy(id: string, awardLoot: boolean): void {
    const enemy = this.enemyPool?.getActive().find(e => e.id === id);
    if (!enemy) return;
    if (awardLoot) {
      this.eventQueue.push({
        type: 'enemyDied',
        enemyId: id,
        xp: enemy.xpValue,
        gold: enemy.goldValue,
      });
    }
    this.enemyPool?.release(id);
  }

  private flushEvents(): void {
    for (const event of this.eventQueue) {
      this.events$.next(event);
    }
    this.eventQueue = [];
  }
}
