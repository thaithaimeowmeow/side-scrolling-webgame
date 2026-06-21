export type GameEvent =
  | { type: 'enemyDied'; enemyId: string; xp: number; gold: number }
  | { type: 'heroDamaged'; damage: number }
  | { type: 'heroHealed'; amount: number }
  | { type: 'heroPositionChanged'; x: number; y: number }
  | { type: 'allyDamaged'; memberId: number; damage: number };
