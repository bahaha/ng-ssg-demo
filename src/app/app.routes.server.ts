import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Client,
  },
  {
    path: 'pokemon-by-id/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => {
      const pokemonIds = process.env['POKEMON_ID']
        ? // incrmental deploys only prerender the specified Pokemon ID
          [process.env['POKEMON_ID']]
        : // Build a list of Pokemon IDs to prerender, in real world this will be a api to fetch from a database
          range(1, 15).map((n) => `${n}`);
      return pokemonIds.map((id) => ({ id }));
    },
  },
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];

function range(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => i + start);
}
