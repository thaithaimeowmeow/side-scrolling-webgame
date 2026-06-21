# Core Services

## GameStateService

Single source of truth.

Stores

- currentPhase
- waveNumber
- currency
- experience
- level
- pendingSpawns
- heroStats

Uses Angular Signals.

---

## EntityService

Tracks every entity.

Stores

- heroPosition
- heroHp
- heroMaxHp
- enemyList

Responsible for

- spawning
- removing
- lookup

---

## CombatLogicService

Pure calculation service.

Input

Hero Stats
Enemy Stats
Active Augments

Output

Damage Result

Never performs rendering.

---

## AugmentService

Stores active augments.

Responsibilities

- add augment
- remove augment
- calculate synergies
- recalculate hero stats

---

## LootService

Handles

- XP
- Gold
- Drops
- Rewards

---

## WaveService

Calculates

- spawn rate
- enemy difficulty
- boss timing