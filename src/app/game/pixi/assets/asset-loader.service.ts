import { Injectable } from '@angular/core';
import { Assets, Rectangle, Texture } from 'pixi.js';
import {
  ALL_CHARACTERS,
  type AnimationDef,
  type AnimationName,
  type CharacterDef,
} from './sprite-manifest';

/**
 * Loads the sprite-strip PNGs once and slices each into an array of frame
 * textures, ready to feed a PixiJS `AnimatedSprite`.
 *
 * Pixi keeps state on the rendering side; this service only owns the immutable
 * frame textures derived from the on-disk assets. Angular game state is
 * untouched.
 */
@Injectable({ providedIn: 'root' })
export class AssetLoaderService {
  /** key `${characterKey}:${animationName}` -> ordered frame textures. */
  private readonly frames = new Map<string, Texture[]>();
  private loadPromise: Promise<void> | null = null;

  /** Idempotent: concurrent/repeat calls share one load. */
  loadAll(): Promise<void> {
    return (this.loadPromise ??= this.doLoad());
  }

  private async doLoad(): Promise<void> {
    // De-duplicate by URL: a base texture is loaded at most once even if two
    // animations reference the same file.
    const baseByUrl = new Map<string, Promise<Texture>>();

    const tasks: Promise<void>[] = [];
    for (const character of ALL_CHARACTERS) {
      for (const name of Object.keys(character.animations) as AnimationName[]) {
        tasks.push(this.loadAnimation(character, name, baseByUrl));
      }
    }
    await Promise.all(tasks);
  }

  private async loadAnimation(
    character: CharacterDef,
    name: AnimationName,
    baseByUrl: Map<string, Promise<Texture>>,
  ): Promise<void> {
    const def = character.animations[name];
    const cacheKey = `${character.key}:${name}`;
    if (this.frames.has(cacheKey)) return;

    const base = await this.loadBase(def, baseByUrl);
    this.frames.set(cacheKey, this.sliceStrip(base, def));
  }

  private loadBase(def: AnimationDef, baseByUrl: Map<string, Promise<Texture>>): Promise<Texture> {
    let pending = baseByUrl.get(def.url);
    if (!pending) {
      pending = Assets.load<Texture>(encodeURI(def.url)).then(texture => {
        // Crisp pixel-art scaling instead of blurred bilinear.
        texture.source.scaleMode = 'nearest';
        return texture;
      });
      baseByUrl.set(def.url, pending);
    }
    return pending;
  }

  /** Cut a horizontal strip into `frameCount` square sub-textures. */
  private sliceStrip(base: Texture, def: AnimationDef): Texture[] {
    const out: Texture[] = [];
    for (let i = 0; i < def.frameCount; i++) {
      out.push(
        new Texture({
          source: base.source,
          frame: new Rectangle(i * def.frameSize, 0, def.frameSize, def.frameSize),
        }),
      );
    }
    return out;
  }

  /** Frame textures for a character animation, or `undefined` if not loaded. */
  getFrames(characterKey: string, name: AnimationName): Texture[] | undefined {
    return this.frames.get(`${characterKey}:${name}`);
  }
}
