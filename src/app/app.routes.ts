import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./game/components/main-menu/main-menu.component').then(
        m => m.MainMenuComponent,
      ),
  },
  {
    path: 'roster',
    loadComponent: () =>
      import('./game/components/roster-select/roster-select.component').then(
        m => m.RosterSelectComponent,
      ),
  },
  {
    path: 'game',
    loadComponent: () =>
      import('./game/components/game/game.component').then(
        m => m.GameComponent,
      ),
  },
];
