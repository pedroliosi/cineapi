import { ApplicationConfig } from '@angular/core';
import { APP_INITIALIZER } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

import { FilmesService } from './services/filmes';

function preloadInitialMovies(filmesService: FilmesService): () => Promise<void> {
  return () => filmesService.precarregarFilmesPopulares();
}

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: preloadInitialMovies,
      deps: [FilmesService],
      multi: true
    },
    provideHttpClient()
  ]
};
