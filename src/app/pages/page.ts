import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ByteHref } from '../core/href.directive';
import { Blocks } from './blocks';
import { ContactForm } from './contact-form';
import { Block, Page, Section } from '../models';
import { pageByPath } from '../content';

const TOC_LABEL = { es: 'Contenido', en: 'Contents' } as const;

@Component({
  selector: 'byte-page',
  imports: [ByteHref, Blocks, ContactForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (page(); as p) {
      @if (p.breadcrumb.length) {
        <nav class="crumbs wrap" aria-label="Breadcrumb">
          <ol>
            @for (c of p.breadcrumb; track $index) {
              <li>@if (c.href) { <a [byteHref]="c.href">{{ c.label }}</a> } @else { <span aria-current="page">{{ c.label }}</span> }</li>
            }
          </ol>
        </nav>
      }

      @for (s of p.sections; track $index) {
        @if (s.level === 1) {
          <section class="hero hero-page" [id]="s.id || null">
            <div class="wrap hero-grid" [class.has-media]="media(s).length">
              <div class="hero-copy">
                @if (s.eyebrow) { <p class="eyebrow eyebrow-gold">{{ s.eyebrow }}</p> }
                <h1>{{ s.title }}</h1>
                <byte-blocks [blocks]="copy(s)" />
              </div>
              @if (media(s).length) { <div class="hero-media"><byte-blocks [blocks]="media(s)" /></div> }
            </div>
          </section>
        } @else if (isLegal() && $index === 1) {
          <div class="wrap legal">
            <nav class="legal-toc" [attr.aria-label]="tocLabel()">
              <strong>{{ tocLabel() }}</strong>
              @for (t of toc(); track t.id) { <a [byteHref]="p.path + '#' + t.id">{{ t.text }}</a> }
            </nav>
            <article class="legal-body">
              <h2 [id]="s.titleId || null">{{ s.title }}</h2>
              <byte-blocks [blocks]="s.blocks" [lang]="p.lang" />
            </article>
          </div>
        } @else if (isStats(s)) {
          <section class="stats" [id]="s.id || null">
            <div class="wrap"><byte-blocks [blocks]="s.blocks" [lang]="p.lang" /></div>
          </section>
        } @else {
          <section class="section" [class.tone-soft]="$index % 2 === 0" [id]="s.id || null">
            <div class="wrap">
              @if (s.title) {
                <header class="section-head">
                  @if (s.eyebrow) { <p class="eyebrow">{{ s.eyebrow }}</p> }
                  <h2>{{ s.title }}</h2>
                </header>
              }
              <byte-blocks [blocks]="s.blocks" [lang]="p.lang" />
            </div>
          </section>
        }
      }

      @if (p.contact; as c) {
        <byte-contact-form [config]="c" [lang]="p.lang" [anchorId]="p.lang === 'en' ? 'contact' : 'conversemos'" />
      }
    }
  `,
})
export class PageComponent {
  private readonly meta = inject(Meta);
  readonly path = input.required<string>();

  protected readonly page = computed<Page | undefined>(() => pageByPath(this.path()));

  protected readonly isLegal = computed(() => /(politica-de-datos|terminos-y-condiciones|privacy-policy|terms-and-conditions)$/.test(this.path()));
  protected readonly tocLabel = computed(() => TOC_LABEL[this.page()?.lang ?? 'es']);
  protected readonly toc = computed(() => {
    const out: { id: string; text: string }[] = [];
    for (const s of this.page()?.sections.slice(1) ?? []) {
      if (s.titleId) out.push({ id: s.titleId, text: s.title });
      for (const b of s.blocks) if (b.t === 'h' && b.id) out.push({ id: b.id, text: b.text });
    }
    return out;
  });

  constructor() {
    effect(() => {
      const d = this.page()?.description;
      if (d) this.meta.updateTag({ name: 'description', content: d });
    });
  }

  protected media(s: Section): Block[] { return s.blocks.filter((b) => b.t === 'img'); }
  protected copy(s: Section): Block[] { return s.blocks.filter((b) => b.t !== 'img'); }

  protected isStats(s: Section): boolean {
    if (s.title || s.eyebrow || s.blocks.length !== 1) return false;
    const b = s.blocks[0];
    return b.t === 'cards' && b.items.every((c) => /^[+~$\d]/.test(c.title) && c.title.length <= 20);
  }
}
