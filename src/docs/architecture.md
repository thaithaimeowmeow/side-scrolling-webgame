# Architecture

## Overview

The application is split into two layers.

Angular

- State Management
- UI
- Draft Screen
- HUD
- Inventory
- Menus

PixiJS

- Rendering
- Animation
- Movement
- Collision Detection
- Combat Visuals

## Data Flow

Signals

↓

Services

↓

Effects

↓

Pixi Engine

↓

Canvas

Pixi never owns game state.

Angular is always the single source of truth.