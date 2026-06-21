import { Container, Graphics } from 'pixi.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRASS_TOP_Y } from '../../shared/types/game-constants';

/** Sky/grass divide — shared with the character placement so they stay aligned. */
const HORIZON_Y = GRASS_TOP_Y;
const FIELD_HEIGHT = CANVAS_HEIGHT - HORIZON_Y;

export class BackgroundRenderer {
  private readonly container: Container;
  private readonly layers: { gfx: Graphics; speed: number; offsetX: number }[] = [];

  constructor(stage: Container) {
    this.container = new Container();
    stage.addChild(this.container);
    this.build();
  }

  private build(): void {
    // Sky — twilight gradient toward the horizon.
    const sky = new Graphics();
    sky.rect(0, 0, CANVAS_WIDTH, HORIZON_Y).fill({ color: 0x141d33 });
    sky.rect(0, HORIZON_Y - 80, CANVAS_WIDTH, 80).fill({ color: 0x243a5e });
    this.container.addChild(sky);

    // Distant hills (slow parallax), sitting on the horizon.
    const farHills = new Graphics();
    this.drawHills(farHills, 0x2b4a7a, 6, HORIZON_Y - 70, HORIZON_Y);
    this.container.addChild(farHills);
    this.layers.push({ gfx: farHills, speed: 0.15, offsetX: 0 });

    const nearHills = new Graphics();
    this.drawHills(nearHills, 0x1d3358, 4, HORIZON_Y - 42, HORIZON_Y);
    this.container.addChild(nearHills);
    this.layers.push({ gfx: nearHills, speed: 0.3, offsetX: 0 });

    // Grass field — base plus depth bands (lighter near horizon, darker in front).
    const field = new Graphics();
    field.rect(0, HORIZON_Y, CANVAS_WIDTH, FIELD_HEIGHT).fill({ color: 0x46883a });
    field.rect(0, HORIZON_Y, CANVAS_WIDTH, 56).fill({ color: 0x5ba049 });
    field.rect(0, CANVAS_HEIGHT - 110, CANVAS_WIDTH, 110).fill({ color: 0x376b2d });
    this.container.addChild(field);

    // Bright sunlit edge where grass meets sky.
    const edge = new Graphics();
    edge.rect(0, HORIZON_Y - 2, CANVAS_WIDTH, 4).fill({ color: 0x77c052 });
    this.container.addChild(edge);

    // Scattered ground patches (full speed) for texture.
    const patches = new Graphics();
    this.drawPatches(patches);
    this.container.addChild(patches);
    this.layers.push({ gfx: patches, speed: 1.0, offsetX: 0 });

    // Back tufts — near the horizon, smaller, slightly slower (parallax depth).
    const backTufts = new Graphics();
    this.drawFieldTufts(backTufts, HORIZON_Y + 16, HORIZON_Y + 110, 72);
    this.container.addChild(backTufts);
    this.layers.push({ gfx: backTufts, speed: 0.7, offsetX: 0 });

    // Front tufts — across the whole field, full speed (strongest motion cue).
    const frontTufts = new Graphics();
    this.drawFieldTufts(frontTufts, HORIZON_Y + 90, CANVAS_HEIGHT - 16, 64);
    this.container.addChild(frontTufts);
    this.layers.push({ gfx: frontTufts, speed: 1.0, offsetX: 0 });
  }

  private drawHills(gfx: Graphics, color: number, count: number, peakY: number, bottomY: number): void {
    const segW = CANVAS_WIDTH / count;
    gfx.moveTo(0, bottomY);
    for (let i = 0; i <= count * 2; i++) {
      const x = (i / 2) * segW;
      const y = i % 2 === 0 ? bottomY : peakY + Math.sin(i * 1.7) * 25;
      gfx.lineTo(x, y);
    }
    gfx.lineTo(CANVAS_WIDTH * 2, bottomY);
    gfx.fill({ color });
  }

  /** Depth scale: tufts grow from back (near horizon) to front (bottom). */
  private depthScale(y: number): number {
    const t = (y - HORIZON_Y) / FIELD_HEIGHT;
    return 0.6 + t * 0.9;
  }

  private drawFieldTufts(gfx: Graphics, topY: number, bottomY: number, spacing: number): void {
    const rowGap = 46;
    const rows = Math.max(1, Math.round((bottomY - topY) / rowGap));
    for (let r = 0; r <= rows; r++) {
      const y = topY + (r * (bottomY - topY)) / rows;
      const rowOffset = (r % 2) * (spacing / 2);
      for (let x = rowOffset; x < CANVAS_WIDTH * 2; x += spacing) {
        const jitterX = ((x * 1.7) % 19) - 9;
        const jitterY = (x % 11) - 5;
        this.drawTuft(gfx, x + jitterX, y + jitterY, this.depthScale(y));
      }
    }
  }

  private drawTuft(gfx: Graphics, x: number, y: number, s: number): void {
    gfx.rect(x, y - 10 * s, 2, 10 * s).fill({ color: 0x4aaa2e });
    gfx.rect(x + 4 * s, y - 13 * s, 2, 13 * s).fill({ color: 0x3d9a26 });
    gfx.rect(x + 8 * s, y - 8 * s, 2, 8 * s).fill({ color: 0x57c038 });
    gfx.rect(x, y - 2, 10 * s, 2).fill({ color: 0x2d7a1a });
  }

  private drawPatches(gfx: Graphics): void {
    for (let x = 30; x < CANVAS_WIDTH * 2; x += 120 + (x % 70)) {
      const y = HORIZON_Y + 40 + (x % (FIELD_HEIGHT - 60));
      const s = this.depthScale(y);
      gfx.ellipse(x, y, 16 * s, 5 * s).fill({ color: 0x3c7a30 });
    }
  }

  /** Scroll the parallax layers by `scrollPx` of world travel (0 while fighting). */
  update(scrollPx: number): void {
    for (const layer of this.layers) {
      layer.offsetX -= scrollPx * layer.speed;
      if (layer.offsetX <= -CANVAS_WIDTH) layer.offsetX += CANVAS_WIDTH;
      layer.gfx.x = layer.offsetX;
    }
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
