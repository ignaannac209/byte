import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { ByteHref } from '../core/href.directive';
import { searchSite } from '../core/site-search';
import { CHROME, pageByPath } from '../content';
import { Lang } from '../models';

/** Textos nuevos de interfaz del buscador (no existen en el sitio actual): revisar con el equipo de contenido. */
const SEARCH_UI: Record<Lang, { open: string; label: string; placeholder: string; none: string; found: (n: number) => string }> = {
  es: { open: 'Buscar', label: 'Buscar en el sitio', placeholder: 'Buscar solución o industria', none: 'Sin resultados', found: (n) => `${n} resultado${n === 1 ? '' : 's'}` },
  en: { open: 'Search', label: 'Search the site', placeholder: 'Search solutions or industries', none: 'No results', found: (n) => `${n} result${n === 1 ? '' : 's'}` },
};

@Component({
  selector: 'byte-header',
  imports: [ByteHref],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="site-header">
      <div class="utility">
        <div class="wrap utility-inner">
          <a [byteHref]="'mailto:' + chrome().footer.email">{{ chrome().footer.email }}</a>
          <a [byteHref]="chrome().footer.support.href">{{ chrome().footer.support.label }}</a>
          <a class="utility-social" [byteHref]="'https://gt.linkedin.com/company/bytesw'" aria-label="LinkedIn BYTE">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V9h3.56v11.45Z" /></svg>
          </a>
        </div>
      </div>
      <div class="wrap bar">
        <a class="brand" [byteHref]="lang() === 'en' ? '/en' : '/'" [attr.aria-label]="chrome().logoLabel">
          <img src="/assets/logo-byte.png" alt="BYTE" width="110" height="93" />
        </a>

        <button class="menu-toggle" type="button" aria-controls="primary-nav" [attr.aria-expanded]="menuOpen()" (click)="toggleMenu()">
          {{ chrome().menuLabel }}
        </button>

        <nav id="primary-nav" class="primary-nav" [class.open]="menuOpen()" [attr.aria-label]="chrome().navLabel">
          @for (item of items(); track $index) {
            @if (item.kind === 'solutions') {
              <div class="mega">
                <button #solutionsBtn type="button" class="mega-trigger" aria-controls="mega-panel" [attr.aria-expanded]="megaOpen()" (click)="toggleMega()">
                  {{ chrome().solutionsLabel }}<span class="chev" aria-hidden="true"></span>
                </button>
                @if (megaOpen()) {
                  <div id="mega-panel" class="mega-panel">
                    <div class="mega-intro">
                      <span>{{ chrome().megaKicker }}</span>
                      <strong>{{ chrome().megaTitle }}</strong>
                      <button type="button" class="mega-close" (click)="closeMega(true)">{{ chrome().megaClose }}</button>
                    </div>
                    <div class="mega-grid">
                      @for (g of chrome().groups; track g.href) {
                        <section class="mega-group">
                          <h3><a [byteHref]="g.href">{{ g.label }}</a></h3>
                          <ul>
                            @for (l of g.links; track l.href) {
                              <li><a [byteHref]="l.href">{{ l.label }}</a></li>
                            }
                          </ul>
                          <a class="mega-all" [byteHref]="g.href">{{ g.viewLabel }} →</a>
                        </section>
                      }
                    </div>
                  </div>
                }
              </div>
            } @else if (item.link) {
              <a [class]="item.link.cta ? 'btn btn-primary nav-cta' : 'nav-link'" [byteHref]="item.link.href">{{ item.link.label }}</a>
            }
          }

          <div class="search">
            <button type="button" class="search-trigger" aria-controls="site-search" [attr.aria-expanded]="searchOpen()" (click)="toggleSearch()">
              {{ searchUi().open }}
            </button>
            @if (searchOpen()) {
              <div id="site-search" class="search-panel" role="search">
                <label class="sr-only" for="site-search-input">{{ searchUi().label }}</label>
                <input #searchInput id="site-search-input" type="search" autocomplete="off" [placeholder]="searchUi().placeholder" [value]="query()" (input)="query.set(searchInput.value)" />
                @if (query().trim().length >= 2) {
                  <p class="search-status" aria-live="polite">{{ hits().length ? searchUi().found(hits().length) : searchUi().none }}</p>
                  <ul>
                    @for (h of hits(); track h.href) {
                      <li><a [byteHref]="h.href"><strong>{{ h.title }}</strong><span>{{ h.description }}</span></a></li>
                    }
                  </ul>
                }
              </div>
            }
          </div>

          <div class="lang-switch" role="group" [attr.aria-label]="chrome().langLabel">
            <a [byteHref]="altHref('es')" lang="es" hreflang="es" title="Español" [attr.aria-current]="lang() === 'es' ? 'page' : null">ES</a>
            <a [byteHref]="altHref('en')" lang="en" hreflang="en" title="English" [attr.aria-current]="lang() === 'en' ? 'page' : null">EN</a>
          </div>
        </nav>
      </div>
    </header>
  `,
})
export class Header {
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly lang = input.required<Lang>();
  protected readonly chrome = computed(() => CHROME[this.lang()]);
  protected readonly searchUi = computed(() => SEARCH_UI[this.lang()]);

  protected readonly menuOpen = signal(false);
  protected readonly megaOpen = signal(false);
  protected readonly searchOpen = signal(false);
  protected readonly query = signal('');
  protected readonly hits = computed(() => searchSite(this.query(), this.lang()));

  private readonly solutionsBtn = viewChild<ElementRef<HTMLButtonElement>>('solutionsBtn');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly url = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map((e) => (e as NavigationEnd).urlAfterRedirects)),
    { initialValue: typeof location === 'undefined' ? '/' : location.pathname },
  );

  protected readonly items = computed(() => {
    const c = this.chrome();
    let i = 0;
    return c.navSeq.map((kind) => (kind === 'solutions' ? { kind, link: null } : { kind, link: c.links[i++] ?? null }));
  });

  constructor() {
    // Cierra todo al navegar.
    effect(() => {
      this.url();
      this.menuOpen.set(false);
      this.megaOpen.set(false);
      this.searchOpen.set(false);
      this.query.set('');
    });
    effect(() => {
      if (this.searchOpen()) queueMicrotask(() => this.searchInput()?.nativeElement.focus());
    });
  }

  protected altHref(target: Lang): string {
    const path = this.url().split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    return pageByPath(path)?.alt[target] ?? (target === 'en' ? '/en' : '/');
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
    if (!this.menuOpen()) this.megaOpen.set(false);
  }
  protected toggleMega(): void {
    this.megaOpen.update((v) => !v);
    if (this.megaOpen()) this.searchOpen.set(false);
  }
  protected toggleSearch(): void {
    this.searchOpen.update((v) => !v);
    if (this.searchOpen()) this.megaOpen.set(false);
  }
  protected closeMega(focusTrigger: boolean): void {
    this.megaOpen.set(false);
    if (focusTrigger) this.solutionsBtn()?.nativeElement.focus();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.megaOpen()) return this.closeMega(true);
    if (this.searchOpen()) return this.searchOpen.set(false);
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.host.nativeElement.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocClick(e: MouseEvent): void {
    if (!this.host.nativeElement.contains(e.target as Node)) {
      this.megaOpen.set(false);
      this.searchOpen.set(false);
    }
  }
}
