# Angular to Pixi Integration

Angular owns all game state.

Pixi only renders.

## Initialization

GameComponent

↓

Canvas Element

↓

PixiEngine

↓

Ticker

## Synchronization

effect(() => {

engine.updateHero(heroStats());

engine.spawnEnemies(pendingSpawns());

});

Never mutate Signals from Pixi directly.

Pixi emits events.

Angular updates state.

Effects synchronize state back into Pixi.

One directional flow.

Angular

↓

Pixi

↓

Events

↓

Angular