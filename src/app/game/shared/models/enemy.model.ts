export type EnemyType = 'goblin' | 'skeleton' | 'orc' | 'troll' | 'demon';

export interface Enemy {
  id: string;
  type: EnemyType;
  hp: number;
  maxHp: number;
  attack: number;
  attackSpeed: number; // attacks per second
  attackRange: number; // pixels — distance from the hero at which it stops to attack
  moveSpeed: number;   // pixels per second
  xpValue: number;
  goldValue: number;
  width: number;
  height: number;
}

export type EnemyTemplate = Omit<Enemy, 'id' | 'hp'>;

export const ENEMY_TEMPLATES: Record<EnemyType, EnemyTemplate> = {
  goblin: {
    type: 'goblin',
    maxHp: 10,
    attack: 5,
    attackSpeed: 1.5,
    attackRange: 75,
    moveSpeed: 120,
    xpValue: 10,
    // xpValue: 1000,
    goldValue: 2,
    width: 32,
    height: 36,
  },
  skeleton: {
    type: 'skeleton',
    maxHp: 20,
    attack: 8,
    attackSpeed: 1.0,
    attackRange: 250,
    moveSpeed: 80,
    xpValue: 15,
    goldValue: 3,
    width: 36,
    height: 52,
  },
  orc: {
    type: 'orc',
    maxHp: 35,
    attack: 13,
    attackSpeed: 1.5,
    attackRange: 95,
    moveSpeed: 60,
    xpValue: 25,
    goldValue: 6,
    width: 52,
    height: 56,
  },
  troll: {
    type: 'troll',
    maxHp: 30,
    attack: 20,
    attackSpeed: 0.5,
    attackRange: 150,
    moveSpeed: 40,
    xpValue: 50,
    goldValue: 12,
    width: 68,
    height: 72,
  },
  demon: {
    type: 'demon',
    maxHp: 50,
    attack: 15,
    attackSpeed: 1.0,
    attackRange: 220,
    moveSpeed: 100,
    xpValue: 40,
    goldValue: 10,
    width: 46,
    height: 56,
  },
};

export const ENEMY_COLORS: Record<EnemyType, number> = {
  goblin: 0x4caf50,
  skeleton: 0xbdbdbd,
  orc: 0x795548,
  troll: 0x546e7a,
  demon: 0xab47bc,
};
