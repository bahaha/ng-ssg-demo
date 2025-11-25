import { Component, computed, inject, input, signal, afterNextRender, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpContext } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Pokemon } from './pokemon.service';

@Component({
  selector: 'app-pokemon-by-id',
  imports: [RouterLink],
  template: `
    <h1>Pokemon Details (By ID)</h1>

    <p><a routerLink="/">Back to list</a></p>

    <div style="background: #f0f0f0; padding: 8px; margin: 8px 0; border-radius: 4px;">
      <strong>Data Source:</strong> {{ dataSource() }}
    </div>

    @if (isLoading()) {
      <p>Loading...</p>
    }

    @if (error()) {
      <p>Error: {{ error() }}</p>
    }

    @if (pokemon(); as pkmn) {
      <div>
        <p><strong>Name:</strong> {{ pkmn.name }}</p>
        <p><strong>ID:</strong> {{ pkmn.id }}</p>
        <p><strong>Height:</strong> {{ pkmn.height }}</p>
        <p><strong>Weight:</strong> {{ pkmn.weight }}</p>

        <div>
          <button (click)="toggleTypes()">{{ typesExpanded() ? '▼' : '▶' }} Types</button>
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
  styles: [
    `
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
    `,
  ],
})
export class PokemonByIdComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://pokeapi.co/api/v2';

  readonly id = input.required<string>();

  protected readonly typesExpanded = signal(false);
  protected readonly abilitiesExpanded = signal(false);
  protected readonly pokemon = signal<Pokemon | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly types = computed(() => {
    const pokemon = this.pokemon();
    return pokemon?.types.map((t) => t.type.name).join(', ') ?? '';
  });

  protected readonly abilities = computed(() => {
    const pokemon = this.pokemon();
    return pokemon?.abilities.map((a) => a.ability.name).join(', ') ?? '';
  });

  protected readonly dataSource = computed(() => {
    if (isPlatformBrowser(this.platformId)) {
      return 'Browser (HttpClient - client-only fetch)';
    }
    return 'Server (Prerendered - no fetch)';
  });

  constructor() {
    // Only fetch on the client side after render
    afterNextRender(() => {
      console.log('Browser - Fetching Pokemon data via HttpClient (client-only)');
      const url = `${this.apiUrl}/pokemon/${this.id()}`;
      this.http.get<Pokemon>(url).subscribe({
        next: (pokemon) => {
          console.log('Browser - Pokemon data fetched:', pokemon);
          this.pokemon.set(pokemon);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Browser - Error fetching Pokemon:', err);
          this.error.set(err.message || 'Failed to load Pokemon');
          this.isLoading.set(false);
        },
      });
    });
  }

  protected toggleTypes(): void {
    this.typesExpanded.update((v) => !v);
  }

  protected toggleAbilities(): void {
    this.abilitiesExpanded.update((v) => !v);
  }
}
