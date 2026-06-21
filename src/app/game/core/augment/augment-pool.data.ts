import type { Augment, Synergy } from '../../shared/models/augment.model';

export const AUGMENT_POOL: Augment[] = [
  // ── Common ──────────────────────────────────────────────
  {
    id: 'iron_skin',
    name: 'Iron Skin',
    description: 'Gain +20 max HP and +2 defense.',
    rarity: 'common',
    tags: ['Tank'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 20 },
      { stat: 'defense', type: 'flat', value: 2 },
    ],
  },
  {
    id: 'quick_strike',
    name: 'Quick Strike',
    description: 'Attack 15% faster.',
    rarity: 'common',
    tags: ['Swift'],
    modifiers: [{ stat: 'attackSpeed', type: 'percent', value: 0.15 }],
  },
  {
    id: 'eagle_eye',
    name: 'Eagle Eye',
    description: 'Increase attack range by 80px.',
    rarity: 'common',
    tags: ['Critical'],
    modifiers: [{ stat: 'attackRange', type: 'flat', value: 80 }],
  },
  {
    id: 'heavy_blows',
    name: 'Heavy Blows',
    description: 'Deal +6 damage per hit.',
    rarity: 'common',
    tags: ['Warrior'],
    modifiers: [{ stat: 'attack', type: 'flat', value: 6 }],
  },
  {
    id: 'war_paint',
    name: 'War Paint',
    description: 'Reduce incoming damage by 3.',
    rarity: 'common',
    tags: ['Warrior'],
    modifiers: [{ stat: 'defense', type: 'flat', value: 3 }],
  },
  {
    id: 'battle_stance',
    name: 'Battle Stance',
    description: 'Gain +10 max HP and +3 attack.',
    rarity: 'common',
    tags: ['Warrior'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 10 },
      { stat: 'attack', type: 'flat', value: 3 },
    ],
  },
  {
    id: 'toxic_coating',
    name: 'Toxic Coating',
    description: 'Coat your weapon in poison, dealing +4 damage per hit.',
    rarity: 'common',
    tags: ['Poison'],
    modifiers: [{ stat: 'attack', type: 'flat', value: 4 }],
    specialEffect: 'apply_poison'
  },
  {
    id: 'static_charge',
    name: 'Static Charge',
    description: 'Attack 10% faster and gain +10 attack range.',
    rarity: 'common',
    tags: ['Lightning'],
    modifiers: [
      { stat: 'attackSpeed', type: 'percent', value: 0.1 },
      { stat: 'attackRange', type: 'flat', value: 10 }
    ]
  },
  {
    id: 'flaming_sword',
    name: 'Flaming Sword',
    description: 'Gain +8 damage but lose 1 defense.',
    rarity: 'common',
    tags: ['Fire', 'Warrior'],
    modifiers: [
      { stat: 'attack', type: 'flat', value: 8 },
      { stat: 'defense', type: 'flat', value: -1 }
    ]
  },
  {
    id: 'loyal_pup',
    name: 'Loyal Pup',
    description: 'Gain +10 max HP and +2% move speed.',
    rarity: 'common',
    tags: ['Summoner'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 10 },
      { stat: 'moveSpeed', type: 'percent', value: 0.02 }
    ],
    specialEffect: 'summon_pup' // Hook this in PixiJS to draw a small dog following the hero!
  },
  // ── Rare ────────────────────────────────────────────────
  {
    id: 'battle_frenzy',
    name: 'Battle Frenzy',
    description: 'Deal 15% more damage and attack 10% faster.',
    rarity: 'rare',
    tags: ['Warrior', 'Swift'],
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.15 },
      { stat: 'attackSpeed', type: 'percent', value: 0.1 },
    ],
  },
  {
    id: 'vampiric_touch',
    name: 'Vampiric Touch',
    description: 'Restore 2 HP whenever an enemy dies.',
    rarity: 'rare',
    tags: ['Vampiric'],
    modifiers: [],
    specialEffect: 'vampiric',
  },
  {
    id: 'swift_feet',
    name: 'Swift Feet',
    description: 'Move 25% faster.',
    rarity: 'rare',
    tags: ['Swift'],
    modifiers: [{ stat: 'moveSpeed', type: 'percent', value: 0.25 }],
  },
  {
    id: 'critical_eye',
    name: 'Critical Eye',
    description: 'Gain +10% critical strike chance.',
    rarity: 'rare',
    tags: ['Critical'],
    modifiers: [{ stat: 'critChance', type: 'flat', value: 0.1 }],
  },
  {
    id: 'iron_will',
    name: 'Iron Will',
    description: 'Gain +40 max HP and +5 defense.',
    rarity: 'rare',
    tags: ['Tank'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 40 },
      { stat: 'defense', type: 'flat', value: 5 },
    ],
  },
  {
    id: 'mana_surge',
    name: 'Mana Surge',
    description: 'Increase attack range by 20% and attack speed by 10%.',
    rarity: 'rare',
    tags: ['Mage'],
    modifiers: [
      { stat: 'attackRange', type: 'percent', value: 0.2 },
      { stat: 'attackSpeed', type: 'percent', value: 0.1 },
    ],
  },
  {
    id: 'shadow_step',
    name: 'Shadow Step',
    description: 'Move 30% faster and gain +5% critical chance.',
    rarity: 'rare',
    tags: ['Swift', 'Critical'],
    modifiers: [
      { stat: 'moveSpeed', type: 'percent', value: 0.3 },
      { stat: 'critChance', type: 'flat', value: 0.05 },
    ],
  },
  {
    id: 'venomous_strike',
    name: 'Venomous Strike',
    description: 'Gain +8% critical chance. Critical hits apply deadly venom.',
    rarity: 'rare',
    tags: ['Poison', 'Critical'],
    modifiers: [{ stat: 'critChance', type: 'flat', value: 0.08 }],
    specialEffect: 'poison_crit'
  },
  {
    id: 'cauterize',
    name: 'Cauterize',
    description: 'Regenerate 1 HP per second, but lose 15 max HP.',
    rarity: 'rare',
    tags: ['Fire', 'Vampiric'],
    modifiers: [
      { stat: 'regenPerSecond', type: 'flat', value: 1 },
      { stat: 'maxHp', type: 'flat', value: -15 }
    ]
  },
  {
    id: 'necromancy',
    name: 'Necromancy',
    description: 'Gain +15% attack range. Enemies killed have a chance to rise as skeleton minions.',
    rarity: 'rare',
    tags: ['Summoner', 'Mage'],
    modifiers: [{ stat: 'attackRange', type: 'percent', value: 0.15 }],
    specialEffect: 'summon_skeleton_on_kill'
  },
  {
    id: 'shockwave',
    name: 'Shockwave',
    description: 'Attacks deal +10% damage and have a chance to briefly stun.',
    rarity: 'rare',
    tags: ['Lightning', 'Warrior'],
    modifiers: [{ stat: 'attack', type: 'percent', value: 0.1 }],
    specialEffect: 'stun_proc'
  },
  // ── Epic ────────────────────────────────────────────────
  {
    id: 'berserker',
    name: 'Berserker',
    description: 'Deal 30% more damage, but lose 5 defense.',
    rarity: 'epic',
    tags: ['Warrior', 'Fire'],
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.3 },
      { stat: 'defense', type: 'flat', value: -5 },
    ],
  },
  {
    id: 'deaths_embrace',
    name: "Death's Embrace",
    description: 'Restore 5 HP on each kill and deal 20% more damage.',
    rarity: 'epic',
    tags: ['Vampiric'],
    modifiers: [{ stat: 'attack', type: 'percent', value: 0.2 }],
    specialEffect: 'vampiric2',
  },
  {
    id: 'thunder_strike',
    name: 'Thunder Strike',
    description: 'Attack 25% faster with 25% greater range.',
    rarity: 'epic',
    tags: ['Lightning'],
    modifiers: [
      { stat: 'attackSpeed', type: 'percent', value: 0.25 },
      { stat: 'attackRange', type: 'percent', value: 0.25 },
    ],
  },
  {
    id: 'fortified',
    name: 'Fortified',
    description: 'Gain +60 max HP and +10 defense.',
    rarity: 'epic',
    tags: ['Tank'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 60 },
      { stat: 'defense', type: 'flat', value: 10 },
    ],
  },
  {
    id: 'arcane_surge',
    name: 'Arcane Surge',
    description: 'Deal 20% more damage with 30% greater range.',
    rarity: 'epic',
    tags: ['Mage'],
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.2 },
      { stat: 'attackRange', type: 'percent', value: 0.3 },
    ],
  },
  {
    id: 'lethal_precision',
    name: 'Lethal Precision',
    description: 'Critical hits deal 2.5x damage instead of 2x, and gain +10% crit chance.',
    rarity: 'epic',
    tags: ['Critical', 'Swift'],
    modifiers: [
      { stat: 'critMultiplier', type: 'flat', value: 0.5 }, // Assuming base is 2.0
      { stat: 'critChance', type: 'flat', value: 0.1 }
    ]
  },
  {
    id: 'plague_bringer',
    name: 'Plague Bringer',
    description: 'Gain +20% move speed and emit a toxic aura that hurts nearby enemies.',
    rarity: 'epic',
    tags: ['Poison', 'Swift'],
    modifiers: [{ stat: 'moveSpeed', type: 'percent', value: 0.2 }],
    specialEffect: 'poison_aura'
  },
  {
    id: 'meteor_shower',
    name: 'Meteor Shower',
    description: 'Deal 25% more damage. Attacks have a chance to call down a meteor.',
    rarity: 'epic',
    tags: ['Fire', 'Mage'],
    modifiers: [{ stat: 'attack', type: 'percent', value: 0.25 }],
    specialEffect: 'meteor_proc'
  },
  // ── Legendary ───────────────────────────────────────────
  {
    id: 'avatar_of_death',
    name: 'Avatar of Death',
    description: 'Deal 50% more damage. Critical hits deal 3x instead of 2x. Attack 20% faster.',
    rarity: 'legendary',
    tags: ['Warrior', 'Critical', 'Fire'],
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.5 },
      { stat: 'critMultiplier', type: 'flat', value: 1.0 },
      { stat: 'attackSpeed', type: 'percent', value: 0.2 },
    ],
  },
  {
    id: 'immortal',
    name: 'Immortal',
    description: 'Gain +100 max HP, +15 defense, and regenerate 3 HP per second.',
    rarity: 'legendary',
    tags: ['Tank', 'Vampiric'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 100 },
      { stat: 'defense', type: 'flat', value: 15 },
      { stat: 'regenPerSecond', type: 'flat', value: 3 },
    ],
    specialEffect: 'regen',
  },
  {
    id: 'thunder_god',
    name: 'Thunder God',
    description: 'Attack 50% faster, move 30% faster. Attacks chain lightning to 3 nearby enemies.',
    rarity: 'legendary',
    tags: ['Lightning', 'Swift'],
    modifiers: [
      { stat: 'attackSpeed', type: 'percent', value: 0.5 },
      { stat: 'moveSpeed', type: 'percent', value: 0.3 }
    ],
    specialEffect: 'chain_lightning'
  },
  {
    id: 'dragon_master',
    name: 'Dragon Master',
    description: 'Gain +100 max HP and +30% attack. Summons a permanent Dragon companion.',
    rarity: 'legendary',
    tags: ['Summoner', 'Fire', 'Tank'],
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 100 },
      { stat: 'attack', type: 'percent', value: 0.3 }
    ],
    specialEffect: 'summon_dragon'
  },

  // ── Party / Row support (buff allies, not just the captain) ──
  {
    id: 'rally_banner',
    name: 'Rally Banner',
    description: 'Whole party gains +12 max HP.',
    rarity: 'common',
    tags: ['Tank'],
    targetScope: 'party',
    modifiers: [{ stat: 'maxHp', type: 'flat', value: 12 }],
  },
  {
    id: 'shield_wall',
    name: 'Shield Wall',
    description: 'Frontline allies gain +30 max HP and +4 defense.',
    rarity: 'rare',
    tags: ['Tank'],
    targetScope: 'frontline',
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 30 },
      { stat: 'defense', type: 'flat', value: 4 },
    ],
  },
  {
    id: 'focus_fire',
    name: 'Focus Fire',
    description: 'Backline allies deal +18% damage with +12% range.',
    rarity: 'rare',
    tags: ['Critical'],
    targetScope: 'backline',
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.18 },
      { stat: 'attackRange', type: 'percent', value: 0.12 },
    ],
  },
  {
    id: 'war_drums',
    name: 'War Drums',
    description: 'Whole party attacks 12% faster.',
    rarity: 'epic',
    tags: ['Swift'],
    targetScope: 'party',
    modifiers: [{ stat: 'attackSpeed', type: 'percent', value: 0.12 }],
  },
  {
    id: 'guardians_oath',
    name: "Guardian's Oath",
    description: 'Whole party gains +35 max HP and +4 defense.',
    rarity: 'epic',
    tags: ['Tank'],
    targetScope: 'party',
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 35 },
      { stat: 'defense', type: 'flat', value: 4 },
    ],
  },
  {
    id: 'vanguard',
    name: 'Vanguard',
    description: 'Frontline allies deal +20% damage and gain +6 defense.',
    rarity: 'epic',
    tags: ['Warrior', 'Tank'],
    targetScope: 'frontline',
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.2 },
      { stat: 'defense', type: 'flat', value: 6 },
    ],
  },
  {
    id: 'legion',
    name: 'Legion',
    description: 'Whole party gains +20% attack and +20% max HP.',
    rarity: 'legendary',
    tags: ['Warrior'],
    targetScope: 'party',
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.2 },
      { stat: 'maxHp', type: 'percent', value: 0.2 },
    ],
  },
  {
    id: 'sharpshooters',
    name: 'Sharpshooters',
    description: 'Backline allies gain +35% attack, +25% range, and +10% crit.',
    rarity: 'legendary',
    tags: ['Critical', 'Mage'],
    targetScope: 'backline',
    modifiers: [
      { stat: 'attack', type: 'percent', value: 0.35 },
      { stat: 'attackRange', type: 'percent', value: 0.25 },
      { stat: 'critChance', type: 'flat', value: 0.1 },
    ],
  },
];

export const SYNERGIES: Synergy[] = [
  {
    tags: ['Swift'],
    requiredCount: 2,
    name: 'Wind Walker',
    description: 'Swift x2 → Move an additional 20% faster.',
    modifiers: [{ stat: 'moveSpeed', type: 'percent', value: 0.2 }],
  },
  {
    tags: ['Warrior'],
    requiredCount: 2,
    name: 'Veteran',
    description: 'Warrior x2 → Deal +15 bonus damage.',
    modifiers: [{ stat: 'attack', type: 'flat', value: 15 }],
  },
  {
    tags: ['Tank'],
    requiredCount: 2,
    name: 'Juggernaut',
    description: 'Tank x2 → Gain +30 max HP.',
    modifiers: [{ stat: 'maxHp', type: 'flat', value: 30 }],
  },
  {
    tags: ['Mage'],
    requiredCount: 3,
    name: 'Archmage',
    description: 'Mage x3 → 50% greater range and attack speed.',
    modifiers: [
      { stat: 'attackRange', type: 'percent', value: 0.5 },
      { stat: 'attackSpeed', type: 'percent', value: 0.5 },
    ],
  },
  {
    tags: ['Critical'],
    requiredCount: 2,
    name: 'Assassin',
    description: 'Critical x2 → Gain +15% Critical Strike Chance.',
    modifiers: [{ stat: 'critChance', type: 'flat', value: 0.15 }],
  },
  {
    tags: ['Poison'],
    requiredCount: 2,
    name: 'Toxicologist',
    description: 'Poison x2 → Gain +20% Attack Speed and +5 Defense.',
    modifiers: [
      { stat: 'attackSpeed', type: 'percent', value: 0.2 },
      { stat: 'defense', type: 'flat', value: 5 }
    ],
  },
  {
    tags: ['Fire'],
    requiredCount: 3,
    name: 'Pyromaniac',
    description: 'Fire x3 → Deal 35% more damage.',
    modifiers: [{ stat: 'attack', type: 'percent', value: 0.35 }],
  },
  {
    tags: ['Lightning'],
    requiredCount: 3,
    name: 'Supercell',
    description: 'Lightning x3 → Attack 40% faster and move 20% faster.',
    modifiers: [
      { stat: 'attackSpeed', type: 'percent', value: 0.4 },
      { stat: 'moveSpeed', type: 'percent', value: 0.2 }
    ],
  },
  {
    tags: ['Summoner'],
    requiredCount: 2,
    name: 'Beastmaster',
    description: 'Summoner x2 → Gain +25 Max HP and +15% Attack.',
    modifiers: [
      { stat: 'maxHp', type: 'flat', value: 25 },
      { stat: 'attack', type: 'percent', value: 0.15 }
    ],
  },
  {
    tags: ['Vampiric'],
    requiredCount: 2,
    name: 'Blood Lord',
    description: 'Vampiric x2 → Regenerate 2 HP per second and deal +10 flat damage.',
    modifiers: [
      { stat: 'regenPerSecond', type: 'flat', value: 2 },
      { stat: 'attack', type: 'flat', value: 10 }
    ],
  }
];
