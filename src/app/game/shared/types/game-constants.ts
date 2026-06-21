export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const HERO_X = 320; // leaves room behind the hero for the party line
export const HERO_WIDTH = 48;
export const HERO_HEIGHT = 64;

/** Horizon line: the grass field fills from here to the bottom of the canvas. */
export const GRASS_TOP_Y = 280;

/**
 * Vertical line the hero and enemies stand on. Chosen so their feet
 * (centre + HERO_HEIGHT/2) land in the middle of the grass field.
 */
export const HERO_Y_DEFAULT = (GRASS_TOP_Y + CANVAS_HEIGHT) / 2 - HERO_HEIGHT / 2;

export const ENEMY_SPAWN_X = CANVAS_WIDTH + 70;

/** attackRange at or above this fires a projectile; below it is a melee lunge. */
export const RANGED_ATTACK_THRESHOLD = 200;

