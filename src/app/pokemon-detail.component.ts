import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { PokemonService } from './pokemon.service';

@Component({
  selector: 'app-pokemon-detail',
  imports: [RouterLink],
  template: `
    <h1>Pokemon Details</h1>

    <p><a routerLink="/">Back to list</a></p>

    @if (pokemonResource.isLoading()) {
      <p>Loading...</p>
    }

    @if (pokemonResource.error()) {
      <p>Error: {{ pokemonResource.error()?.message }}</p>
    }

    @if (pokemonResource.value(); as pokemon) {
      <div>
        <p>Name: {{ pokemon.name }}</p>
        <p>ID: {{ pokemon.id }}</p>
        <p>Height: {{ pokemon.height }}</p>
        <p>Weight: {{ pokemon.weight }}</p>

        <div>
          <button (click)="toggleTypes()">
            {{ typesExpanded() ? '▼' : '▶' }} Types
          </button>
          @if (typesExpanded()) {
            <div>
              <p>{{ types() }}</p>
            </div>
          }
        </div>

        <div>
          <button (click)="toggleAbilities()">
            {{ abilitiesExpanded() ? '▼' : '▶' }} Abilities
          </button>
          @if (abilitiesExpanded()) {
            <div>
              <p>{{ abilities() }}</p>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    button {
      padding: 8px 16px;
      margin: 8px 0;
      cursor: pointer;
      background: #f0f0f0;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    button:hover {
      background: #e0e0e0;
    }
  `]
})
export class PokemonDetailComponent {
  private readonly pokemonService = inject(PokemonService);

  readonly name = input.required<string>();

  protected readonly typesExpanded = signal(false);
  protected readonly abilitiesExpanded = signal(false);

  protected readonly pokemonResource = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.pokemonService.getPokemonByName(params)
  });

  protected readonly types = computed(() => {
    const pokemon = this.pokemonResource.value();
    return pokemon?.types.map(t => t.type.name).join(', ') ?? '';
  });

  protected readonly abilities = computed(() => {
    const pokemon = this.pokemonResource.value();
    return pokemon?.abilities.map(a => a.ability.name).join(', ') ?? '';
  });

  protected toggleTypes(): void {
    this.typesExpanded.update(v => !v);
  }

  protected toggleAbilities(): void {
    this.abilitiesExpanded.update(v => !v);
  }
}
