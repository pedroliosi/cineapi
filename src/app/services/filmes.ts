import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class FilmesService {

  private apiKey = '74d8b2e14a99ea74eb2538236789bfaa';
  private baseUrl = 'https://api.themoviedb.org/3';
  private cacheKeyPrefix = 'cineapi-filmes-';
  private filmesPopularesCache: any[] = [];

  constructor(private http: HttpClient) {}

  buscarFilmesPopulares(): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/movie/popular?api_key=${this.apiKey}&language=pt-BR`
    );

  }

  async precarregarFilmesPopulares(): Promise<void> {

    try {

      const cacheLocal = this.obterFilmesCache('home');

      if (cacheLocal.length > 0) {

        this.filmesPopularesCache = cacheLocal;

      }

      const resposta = await firstValueFrom(this.buscarFilmesPopulares());
      this.filmesPopularesCache = resposta.results ?? [];
      this.salvarFilmesCache('home', this.filmesPopularesCache);

    } catch (erro) {

      console.error('Erro ao pré-carregar filmes populares', erro);

    }

  }

  obterFilmesPopularesCache(): any[] {

    return this.obterFilmesCache('home');

  }

  salvarFilmesCache(secao: 'home' | 'em-alta' | 'melhor-avaliados', filmes: any[]): void {

    this.atualizarCacheMemoria(secao, filmes);

    try {

      localStorage.setItem(`${this.cacheKeyPrefix}${secao}`, JSON.stringify(filmes));

    } catch {

      // ignore storage failures

    }

  }

  obterFilmesCache(secao: 'home' | 'em-alta' | 'melhor-avaliados'): any[] {

    const chave = `${this.cacheKeyPrefix}${secao}`;

    if (secao === 'home' && this.filmesPopularesCache.length > 0) {

      return this.filmesPopularesCache;

    }

    try {

      const cacheArmazenado = localStorage.getItem(chave);

      if (cacheArmazenado) {

        const filmes = JSON.parse(cacheArmazenado);
        this.atualizarCacheMemoria(secao, filmes);
        return filmes;

      }

    } catch {

      // ignore storage failures

    }

    return secao === 'home' ? this.filmesPopularesCache : [];

  }

  private atualizarCacheMemoria(secao: 'home' | 'em-alta' | 'melhor-avaliados', filmes: any[]): void {

    if (secao === 'home') {

      this.filmesPopularesCache = filmes;

    }

  }

  pesquisarFilmes(nomeFilme: string): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/search/movie?api_key=${this.apiKey}&language=pt-BR&query=${nomeFilme}`
    );

  }

  buscarDetalhesFilme(id: number): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/movie/${id}?api_key=${this.apiKey}&language=pt-BR`
    );

  }

  buscarTrailer(id: number): Observable<any> {

  return this.http.get(
    `${this.baseUrl}/movie/${id}/videos?api_key=${this.apiKey}`
  );

}

  buscarStreaming(id: number): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/movie/${id}/watch/providers?api_key=${this.apiKey}`
    );

  }

  buscarFilmesEmAlta(): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/trending/movie/week?api_key=${this.apiKey}&language=pt-BR`
    );

  }

  buscarMelhoresFilmes(): Observable<any> {

    return this.http.get(
      `${this.baseUrl}/movie/top_rated?api_key=${this.apiKey}&language=pt-BR`
    );

  }

}