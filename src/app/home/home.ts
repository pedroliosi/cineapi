import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { FilmesService } from '../services/filmes';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})

export class HomeComponent implements OnInit {

  filmes: any[] = [];
  textoPesquisa = '';
  secaoAtual: 'home' | 'em-alta' | 'melhor-avaliados' = 'home';

  filmeSelecionado: any = null;

  trailerUrl: SafeResourceUrl | null = null;

  streamings: any[] = [];
  modalAberto = false;

  constructor(
    private filmesService: FilmesService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarFilmesPopulares();
  }

  carregarFilmesPopulares(): void {
    this.secaoAtual = 'home';

    // keep Home tab title as CineAPI
    document.title = 'CineAPI';

    const filmesCache = this.filmesService.obterFilmesPopularesCache();
    if (filmesCache.length > 0) {
      this.filmes = filmesCache;
    }

    this.filmesService.buscarFilmesPopulares().subscribe({
      next: (resposta) => {
        this.filmes = resposta.results;
        this.filmesService.salvarFilmesCache('home', this.filmes);
        this.irParaTopo();
      },
      error: (err) => {
        console.error('Erro ao buscar filmes populares', err);
        // try again shortly
        setTimeout(() => this.carregarFilmesPopulares(), 500);
      }
    });

  }

  carregarFilmesEmAlta(): void {
    this.secaoAtual = 'em-alta';

    document.title = 'Em Alta';

    const filmesCache = this.filmesService.obterFilmesCache('em-alta');
    if (filmesCache.length > 0) {
      this.filmes = filmesCache;
    }

    this.filmesService.buscarFilmesEmAlta().subscribe(resposta => {

      this.filmes = resposta.results;
      this.filmesService.salvarFilmesCache('em-alta', this.filmes);

      this.irParaTopo();

    });

  }

  carregarMelhoresFilmes(): void {
    this.secaoAtual = 'melhor-avaliados';

    document.title = 'Melhor Avaliados';

    const filmesCache = this.filmesService.obterFilmesCache('melhor-avaliados');
    if (filmesCache.length > 0) {
      this.filmes = filmesCache;
    }

    this.filmesService.buscarMelhoresFilmes().subscribe(resposta => {

      this.filmes = resposta.results;
      this.filmesService.salvarFilmesCache('melhor-avaliados', this.filmes);

      this.irParaTopo();

    });

  }

  abrirSecao(section: 'home' | 'em-alta' | 'melhor-avaliados'): void {
    this.fecharFilme();

    if (section === 'home') {
      this.carregarFilmesPopulares();
      return;
    }

    if (section === 'em-alta') {
      this.carregarFilmesEmAlta();
      return;
    }

    this.carregarMelhoresFilmes();
  }

  pesquisarFilme(): void {

    if (this.textoPesquisa.trim() === '') {

      this.carregarFilmesPopulares();

      return;

    }

    this.filmesService.pesquisarFilmes(this.textoPesquisa).subscribe(resposta => {

      this.filmes = resposta.results;

    });

  }

  abrirFilme(id: number): void {
    this.modalAberto = true;
    this.filmeSelecionado = {
      title: 'Carregando detalhes...',
      overview: 'Buscando informacoes do filme.',
      vote_average: 0,
      release_date: '-'
    };
    this.cdr.detectChanges();

    this.trailerUrl = null;

    this.filmesService.buscarDetalhesFilme(id).subscribe(resposta => {

      this.filmeSelecionado = resposta;
      this.cdr.detectChanges();

    });

    this.filmesService.buscarTrailer(id).subscribe(resposta => {

      const trailer = resposta.results.find(
        (video: any) =>
          video.site === 'YouTube' &&
          video.type === 'Trailer'
      );

      if (trailer) {

        this.trailerUrl =
          this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${trailer.key}`
          );

      }

      this.cdr.detectChanges();

    });

    this.filmesService.buscarStreaming(id).subscribe(resposta => {

      if (resposta.results.BR?.flatrate) {

        this.streamings =
          resposta.results.BR.flatrate;

      } else {

        this.streamings = [];

      }

      this.cdr.detectChanges();

    });

  }

  fecharFilme(): void {

    this.filmeSelecionado = null;

    this.trailerUrl = null;

    this.modalAberto = false;

  }

  irParaTopo(): void {

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

}