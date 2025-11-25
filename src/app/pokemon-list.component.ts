import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { PokemonService } from './pokemon.service';

@Component({
  selector: 'app-pokemon-list',
  imports: [RouterLink],
  template: `
    <h1>Pokemon List</h1>

    @if (pokemonResource.isLoading()) {
      <p>Loading...</p>
    }

    @if (pokemonResource.error()) {
      <p>Error: {{ pokemonResource.error()?.message }}</p>
    }

    @if (pokemonResource.value(); as data) {
      <ul>
        @for (pokemon of data.results; track pokemon.name) {
          <li>
            <a [routerLink]="['/pokemon', pokemon.name]">{{ pokemon.name }}</a>
          </li>
        }
      </ul>

      <hr>
      <h2>Dynamic Prerender Example</h2>
      <p>Try: <a routerLink="/pokemon-by-id/132">Ditto (ID: 132)</a></p>
    }
  `
})
export class PokemonListComponent {
  private readonly pokemonService = inject(PokemonService);

  protected readonly pokemonResource = rxResource({
    stream: () => this.pokemonService.getPokemonList(10)
  });
}
