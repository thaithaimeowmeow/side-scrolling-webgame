import { type EnemyType } from '../../shared/models/enemy.model';
import { type PlayerClass } from '../../shared/models/player-class.model';

/**
 * Sprite asset manifest for the "Tiny Swords" pack (Aseprite source).
 *
 * Every animation PNG is a single-row horizontal strip. The frame size equals
 * the strip's pixel height; the frame count equals width / height. These counts
 * are identical across colour variants because they share one pack layout.
 *
 * Source files live in `src/app/assets/**` and are copied to `/assets/**` at
 * build time (see angular.json). Paths contain spaces, so the loader runs every
 * URL through `encodeURI` before fetching.
 */

export type AnimationName = 'idle' | 'run' | 'attack';

export interface AnimationDef {
  /** Raw (un-encoded) URL relative to the served root. */
  readonly url: string;
  /** Width/height of a single frame in pixels (frames are square here). */
  readonly frameSize: number;
  /** Number of frames in the horizontal strip. */
  readonly frameCount: number;
  /** Playback speed in frames per second. */
  readonly fps: number;
  /** Whether the animation loops. Attacks play once then fall back to run. */
  readonly loop: boolean;
}

export interface CharacterDef {
  /** Unique cache key. */
  readonly key: string;
  /** Uniform display scale applied to the AnimatedSprite. */
  readonly scale: number;
  /** Vertical anchor (0=top, 1=bottom) marking the character's feet in-frame. */
  readonly anchorY: number;
  readonly animations: Record<AnimationName, AnimationDef>;
}

const UNITS = '/assets/Units';

/** Build a Warrior-style character (192px frames). */
function warrior(color: string, key: string, scale: number, attackFile: string): CharacterDef {
  const base = `${UNITS}/${color} Units/Warrior`;
  return {
    key,
    scale,
    anchorY: 0.72,
    animations: {
      idle: { url: `${base}/Warrior_Idle.png`, frameSize: 192, frameCount: 8, fps: 8, loop: true },
      run: { url: `${base}/Warrior_Run.png`, frameSize: 192, frameCount: 6, fps: 12, loop: true },
      attack: { url: `${base}/${attackFile}`, frameSize: 192, frameCount: 4, fps: 14, loop: false },
    },
  };
}

const BLUE = `${UNITS}/Blue Units`;

/** Player-side classes (all Blue faction). Used by the hero and party members. */
export const CLASS_CHARACTERS: Record<PlayerClass, CharacterDef> = {
  // Player default — scrappy worker with a knife stab.
  pawn: {
    key: 'class-pawn',
    scale: 0.62,
    anchorY: 0.72,
    animations: {
      idle: { url: `${BLUE}/Pawn/Pawn_Idle.png`, frameSize: 192, frameCount: 8, fps: 8, loop: true },
      run: { url: `${BLUE}/Pawn/Pawn_Run.png`, frameSize: 192, frameCount: 6, fps: 12, loop: true },
      attack: { url: `${BLUE}/Pawn/Pawn_Interact Knife.png`, frameSize: 192, frameCount: 4, fps: 14, loop: false },
    },
  },
  warrior: warrior('Blue', 'class-warrior', 0.62, 'Warrior_Attack1.png'),
  archer: {
    key: 'class-archer',
    scale: 0.6,
    anchorY: 0.72,
    animations: {
      idle: { url: `${BLUE}/Archer/Archer_Idle.png`, frameSize: 192, frameCount: 6, fps: 8, loop: true },
      run: { url: `${BLUE}/Archer/Archer_Run.png`, frameSize: 192, frameCount: 4, fps: 12, loop: true },
      attack: { url: `${BLUE}/Archer/Archer_Shoot.png`, frameSize: 192, frameCount: 8, fps: 14, loop: false },
    },
  },
  lancer: {
    key: 'class-lancer',
    scale: 0.6,
    anchorY: 0.62,
    animations: {
      idle: { url: `${BLUE}/Lancer/Lancer_Idle.png`, frameSize: 320, frameCount: 12, fps: 8, loop: true },
      run: { url: `${BLUE}/Lancer/Lancer_Run.png`, frameSize: 320, frameCount: 6, fps: 10, loop: true },
      attack: { url: `${BLUE}/Lancer/Lancer_Right_Attack.png`, frameSize: 320, frameCount: 3, fps: 12, loop: false },
    },
  },
  monk: {
    key: 'class-monk',
    scale: 0.6,
    anchorY: 0.72,
    animations: {
      idle: { url: `${BLUE}/Monk/Idle.png`, frameSize: 192, frameCount: 6, fps: 8, loop: true },
      run: { url: `${BLUE}/Monk/Run.png`, frameSize: 192, frameCount: 4, fps: 12, loop: true },
      attack: { url: `${BLUE}/Monk/Heal.png`, frameSize: 192, frameCount: 11, fps: 14, loop: false },
    },
  },
};

/** Each enemy type maps to a distinct unit/colour so waves read clearly. */
export const ENEMY_CHARACTERS: Record<EnemyType, CharacterDef> = {
  // Small, fast, weak — Red Pawn (worker). No dedicated attack; reuse run.
  goblin: {
    key: 'enemy-goblin',
    scale: 0.5,
    anchorY: 0.72,
    animations: {
      idle: { url: `${UNITS}/Red Units/Pawn/Pawn_Idle.png`, frameSize: 192, frameCount: 8, fps: 8, loop: true },
      run: { url: `${UNITS}/Red Units/Pawn/Pawn_Run.png`, frameSize: 192, frameCount: 6, fps: 12, loop: true },
      attack: { url: `${UNITS}/Red Units/Pawn/Pawn_Run.png`, frameSize: 192, frameCount: 6, fps: 12, loop: true },
    },
  },
  // Ranged-looking, bony — Purple Archer. Attack uses the shoot strip.
  skeleton: {
    key: 'enemy-skeleton',
    scale: 0.52,
    anchorY: 0.72,
    animations: {
      idle: { url: `${UNITS}/Purple Units/Archer/Archer_Idle.png`, frameSize: 192, frameCount: 6, fps: 8, loop: true },
      run: { url: `${UNITS}/Purple Units/Archer/Archer_Run.png`, frameSize: 192, frameCount: 4, fps: 12, loop: true },
      attack: { url: `${UNITS}/Purple Units/Archer/Archer_Shoot.png`, frameSize: 192, frameCount: 8, fps: 14, loop: false },
    },
  },
  // Bruiser — Red Warrior.
  orc: warrior('Red', 'enemy-orc', 0.62, 'Warrior_Attack1.png'),
  // Biggest, slowest — Black Lancer (320px frames).
  troll: {
    key: 'enemy-troll',
    scale: 0.7,
    anchorY: 0.62,
    animations: {
      idle: { url: `${UNITS}/Black Units/Lancer/Lancer_Idle.png`, frameSize: 320, frameCount: 12, fps: 8, loop: true },
      run: { url: `${UNITS}/Black Units/Lancer/Lancer_Run.png`, frameSize: 320, frameCount: 6, fps: 10, loop: true },
      attack: { url: `${UNITS}/Black Units/Lancer/Lancer_Right_Attack.png`, frameSize: 320, frameCount: 3, fps: 12, loop: false },
    },
  },
  // Fast, aggressive — Purple Warrior with the second attack swing.
  demon: {
    key: 'enemy-demon',
    scale: 0.52,
    anchorY: 0.7,
    animations: {
      idle: { url: `${UNITS}/Black Units/Monk/Idle.png`, frameSize: 192, frameCount: 6, fps: 8, loop: true },
      run: { url: `${UNITS}/Black Units/Monk/Run.png`, frameSize: 192, frameCount: 4, fps: 10, loop: true },
      attack: { url: `${UNITS}/Black Units/Monk/Heal.png`, frameSize: 192, frameCount: 12, fps: 12, loop: false },
    },
  },
};

/** All characters needing preload (every player class + every enemy variant). */
export const ALL_CHARACTERS: readonly CharacterDef[] = [
  ...Object.values(CLASS_CHARACTERS),
  ...Object.values(ENEMY_CHARACTERS),
];
