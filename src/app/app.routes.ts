import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pokemon-list.component').then((m) => m.PokemonListComponent),
  },
  {
    path: 'pokemon-by-id/:id',
    loadComponent: () => import('./pokemon-by-id.component').then((m) => m.PokemonByIdComponent),
  },
];
