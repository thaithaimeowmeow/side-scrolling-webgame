import { Container, Text } from 'pixi.js';

interface FloatingTextEntry {
  text: Text;
  vy: number;
  lifetime: number;
  maxLifetime: number;
  inUse: boolean;
}

const POOL_SIZE = 40;
const DEFAULT_LIFETIME = 0.8;

export class FloatingTextSystem {
  private readonly pool: FloatingTextEntry[] = [];
  private readonly stage: Container;

  constructor(stage: Container) {
    this.stage = stage;
    for (let i = 0; i < POOL_SIZE; i++) {
      const text = new Text({
        text: '',
        style: { fill: 0xffffff, fontSize: 20, fontWeight: 'bold', dropShadow: { distance: 1, blur: 2 } },
      });
      text.anchor.set(0.5);
      text.visible = false;
      stage.addChild(text);
      this.pool.push({ text, vy: 60, lifetime: 0, maxLifetime: DEFAULT_LIFETIME, inUse: false });
    }
  }

  spawn(value: number, isCrit: boolean, x: number, y: number): void {
    const entry = this.pool.find(e => !e.inUse);
    if (!entry) return;

    entry.text.text = isCrit ? `${value}!` : `${value}`;
    entry.text.style.fill = isCrit ? 0xffd740 : 0xffffff;
    entry.text.style.fontSize = isCrit ? 26 : 18;
    entry.text.x = x;
    entry.text.y = y;
    entry.text.alpha = 1;
    entry.text.visible = true;
    entry.vy = isCrit ? 90 : 65;
    entry.lifetime = DEFAULT_LIFETIME;
    entry.maxLifetime = DEFAULT_LIFETIME;
    entry.inUse = true;
  }

  spawnHeal(value: number, x: number, y: number): void {
    const entry = this.pool.find(e => !e.inUse);
    if (!entry) return;

    entry.text.text = `+${value}`;
    entry.text.style.fill = 0x69f0ae;
    entry.text.style.fontSize = 16;
    entry.text.x = x;
    entry.text.y = y;
    entry.text.alpha = 1;
    entry.text.visible = true;
    entry.vy = 50;
    entry.lifetime = DEFAULT_LIFETIME;
    entry.maxLifetime = DEFAULT_LIFETIME;
    entry.inUse = true;
  }

  update(deltaSeconds: number): void {
    for (const entry of this.pool) {
      if (!entry.inUse) continue;

      entry.lifetime -= deltaSeconds;
      entry.text.y -= entry.vy * deltaSeconds;
      entry.text.alpha = entry.lifetime / entry.maxLifetime;

      if (entry.lifetime <= 0) {
        entry.text.visible = false;
        entry.inUse = false;
      }
    }
  }

  destroy(): void {
    for (const entry of this.pool) {
      entry.text.destroy();
    }
  }
}
