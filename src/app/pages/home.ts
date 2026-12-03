import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ByteHref } from '../core/href.directive';
import { TrustedSvgPipe } from '../core/safe-html.pipe';
import { ContactForm } from './contact-form';
import { Carousel } from '../core/carousel';
import { HOME, pageByPath } from '../content';
import { Lang } from '../models';

@Component({
  selector: 'byte-home',
  imports: [ByteHref, TrustedSvgPipe, ContactForm, Carousel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let h = data();
    <section class="hero hero-home">
      <div class="wrap hero-grid has-media">
       <div class="hero-copy">
        <p class="eyebrow eyebrow-gold">{{ h.hero.eyebrow }}</p>
        <h1>
          @for (p of h.hero.titleParts; track $index) {
            @if (p.em) { <em>{{ p.text }}</em> } @else { {{ p.text }}{{ ' ' }} }
          }
        </h1>
        <p class="lead">{{ h.hero.lead }}</p>
        <div class="actions"><a class="btn btn-primary" [byteHref]="h.hero.cta.href">{{ h.hero.cta.label }}</a></div>
       </div>
       <figure class="hero-photo">
         <img src="/assets/byte-edificio.webp" [alt]="lang() === 'en' ? 'Corporate building with a glass facade' : 'Edificio corporativo con fachada de vidrio'" width="1600" height="1129" fetchpriority="high" />
       </figure>
      </div>
    </section>

    <section class="stats stats-home" aria-labelledby="evidence-title">
      <div class="wrap stats-grid">
        <div>
          <p class="eyebrow">{{ h.evidence.eyebrow }}</p>
          <h2 id="evidence-title">{{ h.evidence.title }}</h2>
        </div>
        <dl class="facts">
          @for (s of h.evidence.stats; track $index) {
            <div><dt>{{ s.label }}</dt><dd>{{ s.value }}</dd></div>
          }
        </dl>
      </div>
    </section>

    <section class="section" [id]="h.industries.id" aria-labelledby="industries-title">
      <div class="wrap">
        <header class="section-head split">
          <div>
            <p class="eyebrow">{{ h.industries.eyebrow }}</p>
            <h2 id="industries-title">{{ h.industries.title }}</h2>
          </div>
          <p>{{ h.industries.intro }}</p>
        </header>
        <byte-carousel trackClass="tiles" mode="cover" [autoplayMs]="5000" [lang]="lang()">
          @for (t of h.industries.tiles; track t.href) {
            <a class="tile" [byteHref]="t.href">
              <span class="tile-photo"><img [src]="t.img" [alt]="t.alt" loading="lazy" decoding="async" [style.object-position]="t.position || null" /></span>
              <span class="tile-copy">
                <span><h3>{{ t.title }}</h3><p>{{ t.text }}</p></span>
                <span class="tile-arrow" aria-hidden="true">↗︎</span>
              </span>
            </a>
          }
        </byte-carousel>
      </div>
    </section>

    <section class="section tone-soft" [id]="h.portfolio.id" aria-labelledby="portfolio-title">
      <div class="wrap">
        <header class="section-head split">
          <div>
            <p class="eyebrow">{{ h.portfolio.eyebrow }}</p>
            <h2 id="portfolio-title">{{ h.portfolio.title }}</h2>
          </div>
          <p>{{ h.portfolio.intro }}</p>
        </header>
        <div class="board">
          <div class="board-top">
            <div><p class="board-kicker">{{ h.portfolio.kicker }}</p><h3>{{ h.portfolio.boardTitle }}</h3></div>
            <span class="board-mode">{{ h.portfolio.mode }}</span>
          </div>
          <div class="board-filters" role="group" [attr.aria-label]="h.portfolio.filterLabel">
            @for (f of h.portfolio.filters; track f.id) {
              <button type="button" [attr.aria-pressed]="filter() === f.id" (click)="filter.set(f.id)">{{ f.label }}</button>
            }
          </div>
          <p class="board-status" aria-live="polite">{{ status() }}</p>
          <byte-carousel trackClass="board-grid" [lang]="lang()">
            @for (c of visibleCards(); track c.title) {
              <article class="board-card">
                <div class="board-card-top">
                  <span class="board-icon" aria-hidden="true" [innerHTML]="c.icon | trustedSvg"></span>
                  <span>{{ c.category }}</span>
                </div>
                <h4>{{ c.title }}</h4>
                <p>{{ c.text }}</p>
                <div class="board-routes" role="group" [attr.aria-label]="c.routesLabel">
                  @for (r of routesFor(c); track r.href) {
                    <a [byteHref]="r.href">{{ r.label }} <span aria-hidden="true">↗︎</span></a>
                  }
                </div>
              </article>
            }
          </byte-carousel>
          <ul class="board-legend">
            @for (l of h.portfolio.legend; track $index) { <li>{{ l }}</li> }
          </ul>
        </div>
        <p class="note">{{ h.portfolio.note }}</p>
      </div>
    </section>

    <section class="section dark" [id]="h.capabilities.id" aria-labelledby="cap-title">
      <div class="wrap">
        <header class="section-head split">
          <div>
            <p class="eyebrow eyebrow-gold">{{ h.capabilities.eyebrow }}</p>
            <h2 id="cap-title">{{ h.capabilities.title }}</h2>
          </div>
          <p>{{ h.capabilities.intro }}</p>
        </header>
        <byte-carousel trackClass="value-grid" [lang]="lang()">
          @for (c of h.capabilities.items; track c.title) {
            <article class="value-card">
              <span class="value-icon" aria-hidden="true" [innerHTML]="c.icon | trustedSvg"></span>
              <h3>{{ c.title }}</h3>
              <p>{{ c.text }}</p>
            </article>
          }
        </byte-carousel>
        <p class="note note-light">{{ h.capabilities.note }}</p>
      </div>
    </section>

    <section class="section" [id]="h.delivery.id" aria-labelledby="delivery-title">
      <div class="wrap">
        <header class="section-head split">
          <div>
            <p class="eyebrow">{{ h.delivery.eyebrow }}</p>
            <h2 id="delivery-title">{{ h.delivery.title }}</h2>
          </div>
          <p>{{ h.delivery.intro }}</p>
        </header>
        <ol class="steps">
          @for (s of h.delivery.steps; track s.n) {
            <li><span class="step-n" aria-hidden="true">{{ s.n }}</span><h3>{{ s.title }}</h3><p>{{ s.text }}</p></li>
          }
        </ol>
      </div>
    </section>

    @if (contact(); as c) {
      <byte-contact-form [config]="c" [lang]="lang()" [anchorId]="lang() === 'en' ? 'contact' : 'conversemos'" />
    }
  `,
})
export class HomeComponent {
  private readonly meta = inject(Meta);
  readonly lang = input<Lang>('es');

  protected readonly data = computed(() => HOME[this.lang()]);
  protected readonly contact = computed(() => pageByPath(this.lang() === 'en' ? '/en' : '/')?.contact ?? null);

  protected readonly filter = signal('all');
  protected readonly visibleCards = computed(() => {
    const f = this.filter();
    return this.data().portfolio.cards.filter((c) => f === 'all' || c.industries.includes(f));
  });
  protected readonly status = computed(() => {
    const p = this.data().portfolio;
    const label = p.filters.find((x) => x.id === this.filter())?.statusLabel ?? '';
    return label + p.statusSuffix;
  });

  constructor() {
    effect(() => {
      const d = pageByPath(this.lang() === 'en' ? '/en' : '/')?.description;
      if (d) this.meta.updateTag({ name: 'description', content: d });
    });
    effect(() => { this.lang(); this.filter.set('all'); });
  }

  protected routesFor(c: { routes: { industry: string; label: string; href: string }[] }) {
    const f = this.filter();
    return f === 'all' ? c.routes : c.routes.filter((r) => r.industry === f);
  }
}
