import { Container, Graphics } from 'pixi.js';

interface Projectile {
  gfx: Graphics;
  x: number;
  y: number;
  tx: number;
  ty: number;
  speed: number;
  life: number;
  resolve: (() => void) | null;
  inUse: boolean;
}

const POOL_SIZE = 48;
const MAX_LIFE = 2.5; // seconds, safety despawn

/**
 * Pooled projectiles for ranged attacks. Each travels toward a captured target
 * point and runs its `resolve` callback (which applies damage) on arrival.
 */
export class ProjectileSystem {
  private readonly pool: Projectile[] = [];
  private readonly stage: Container;

  constructor(stage: Container) {
    this.stage = stage;
    for (let i = 0; i < POOL_SIZE; i++) {
      const gfx = new Graphics();
      // A small bolt drawn around its own origin; tinted + rotated per shot.
      gfx.rect(-9, -2, 18, 4).fill({ color: 0xffffff });
      gfx.circle(9, 0, 3).fill({ color: 0xffffff });
      gfx.visible = false;
      stage.addChild(gfx);
      this.pool.push({ gfx, x: 0, y: 0, tx: 0, ty: 0, speed: 0, life: 0, resolve: null, inUse: false });
    }
  }

  spawn(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    speed: number,
    color: number,
    resolve: () => void,
  ): void {
    const p = this.pool.find(e => !e.inUse);
    if (!p) {
      resolve(); // pool exhausted — apply damage immediately so nothing is lost
      return;
    }
    p.x = fromX;
    p.y = fromY;
    p.tx = toX;
    p.ty = toY;
    p.speed = speed;
    p.life = MAX_LIFE;
    p.resolve = resolve;
    p.inUse = true;

    p.gfx.tint = color;
    p.gfx.x = fromX;
    p.gfx.y = fromY;
    p.gfx.rotation = Math.atan2(toY - fromY, toX - fromX);
    p.gfx.visible = true;
  }

  update(deltaSeconds: number): void {
    for (const p of this.pool) {
      if (!p.inUse) continue;

      p.life -= deltaSeconds;
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * deltaSeconds;

      if (dist <= step || p.life <= 0) {
        const resolve = p.resolve;
        this.release(p);
        resolve?.();
        continue;
      }

      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      p.gfx.x = p.x;
      p.gfx.y = p.y;
    }
  }

  private release(p: Projectile): void {
    p.inUse = false;
    p.resolve = null;
    p.gfx.visible = false;
  }

  destroy(): void {
    for (const p of this.pool) p.gfx.destroy();
    this.pool.length = 0;
  }
}
