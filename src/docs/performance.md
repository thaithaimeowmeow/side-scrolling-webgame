# Performance Guidelines

## OnPush

Every Angular UI component uses

ChangeDetectionStrategy.OnPush

---

## No DOM Damage Numbers

Never

document.createElement()

Never

span

Always

PIXI.Text

---

## Object Pooling

Enemy dies

↓

Inactive

↓

Pool

↓

Reuse

Never destroy sprites.

---

## Asset Loading

Main Menu

↓

Load

Sprite Sheets

Texture Atlases

Audio

Animations

↓

Gameplay

No lazy loading during combat.

---

## Rendering

Batch sprites

Reuse textures

Avoid allocations inside update()

Avoid creating arrays every frame