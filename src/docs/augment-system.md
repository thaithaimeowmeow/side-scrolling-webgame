# TFT Augment System

The Augment System is the primary progression mechanic of the game. Players draft powerful upgrades during gameplay that permanently modify the strength and behavior of their party.

The system is designed to be completely data-driven, allowing new augments, synergies, and targeting rules to be added without modifying core gameplay logic.

---

# Augment Interface

```typescript
export interface Augment {
  id: string;
  name: string;
  description: string;
  rarity: AugmentRarity;

  tags: SynergyTag[];

  targetScope: TargetScope;

  modifiers: StatModifier[];

  specialEffect?: SpecialEffect;
}
```

---

# Rarity

| Rarity | Purpose |
| ---------------- | -------------------------------- |
| Common | Basic stat upgrades |
| Rare | Strong specialized upgrades |
| Epic | Build-defining augments |
| Legendary | Game-changing effects |

---

# Target Scope

Every augment has a **Target Scope** that determines which units receive its modifiers.

This allows the same augmentation engine to support multiple playstyles without changing the calculation logic.

```typescript
export type TargetScope =
    | 'captain'
    | 'party'
    | 'randomAlly'
    | 'frontline'
    | 'backline'
    | 'summons';
```

---

# Captain Scope

## Overview

The **captain** scope is designed around a "Main Character" focused playstyle.

The player's hero becomes the primary damage dealer and carries the run, while recruited allies function as support units.

```
Captain

↑

Receives ALL captain augments

↓

Party

Support
Heal
Tank
Crowd Control
Utility
```

---

## Gameplay Philosophy

Instead of distributing power across multiple units:

```
+10 Attack

↓

Party

Hero +2
Mage +2
Tank +2
Archer +2
Support +2
```

Power is concentrated into one character:

```
+10 Attack

↓

Captain

Hero +10
```

This creates a much stronger feeling of progression and allows players to build extremely powerful characters.

---

# Captain Characteristics

## Hyper Scaling

Every drafted augment increases the same unit.

Example

```
Attack

20

↓

40

↓

80

↓

160

↓

320
```

The captain continuously becomes stronger throughout the run.

---

## Tactical Gameplay

Since the captain is responsible for most of the team's damage,

the remaining party members naturally become:

- Tanks
- Healers
- Shield generators
- Crowd control specialists
- Buff providers

This creates a natural:

```
Protect the Captain

↓

Captain survives

↓

Captain deals damage

↓

Enemies die
```

gameplay loop.

---

## RPG Satisfaction

Players are rewarded by watching their personal hero evolve from

```
Weak Adventurer

↓

Experienced Fighter

↓

Elite Warrior

↓

Legendary Hero
```

instead of distributing upgrades across multiple characters.

---

## Development Benefits

### Easier Balancing

Only one unit receives the majority of stat modifiers.

Developers only need to monitor one scaling curve instead of balancing five independent builds.

---

### Easier Debugging

Instead of asking:

```
Which augment affected which unit?
```

the answer is always:

```
Captain only.
```

making bugs significantly easier to identify.

---

### Lower Player Mental Load

Players only need to optimize

```
ONE

Hero Build
```

instead of

```
Hero
Tank
Mage
Support
Archer
```

simultaneously.

---

# PartyService Implementation

The PartyService is responsible for applying augment modifiers.

Every calculation checks the augment target scope before modifying stats.

```typescript
for (const member of partyMembers) {

    if (augment.targetScope === 'captain') {

        if (member.id === captainId) {

            applyModifiers(member, augment.modifiers);

        }

    }

}
```

---

# Future Target Scopes

The engine is designed to support additional targeting rules.

| Scope | Description |
| ---------------- | -------------------------------------- |
| captain | Main character only |
| party | Every party member |
| randomAlly | One random ally |
| frontline | Tank/front row units |
| backline | Ranged units |
| summons | Summoned creatures only |

Example:

```
Captain Buff

↓

Hero +20 Attack

Party unchanged
```

vs

```
Party Buff

↓

Hero +5

Tank +5

Mage +5

Support +5
```

---

# Synergy Tags

Synergy Tags are passive classifications attached to augments.

Collecting multiple augments with the same tag unlocks hidden bonuses.

Available tags:

- Mage
- Swift
- Vampiric
- Warrior
- Summoner
- Critical
- Tank
- Poison
- Fire
- Lightning

---

# Example Synergy

Player drafts

```
Mage

Mage

Mage
```

↓

Automatically unlocks

```
Hidden Synergy

Archmage
```

↓

```
+50% Ability Damage

+20 Mana Regeneration
```

without requiring another augment selection.

---

# Draft Selection Flow

```
Level Up

↓

Pause Gameplay

↓

Generate Candidate Pool

↓

Filter Invalid Choices

↓

Apply Rarity Weights

↓

Randomize

↓

Display Three Cards

↓

Player Selects One

↓

Apply Target Scope

↓

Recalculate Party Stats

↓

Recalculate Synergies

↓

Resume Gameplay
```

---

# Design Goals

The Augment System should always prioritize:

- Data-driven implementation
- Easy content expansion
- Predictable balancing
- Strong RPG progression
- Clear player decision making
- Minimal calculation complexity

Every new augment should be creatable by adding data only, without modifying the augmentation engine itself.