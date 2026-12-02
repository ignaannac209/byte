import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ByteHref } from '../core/href.directive';
import { Offices } from '../offices/offices';
import { Block, Lang } from '../models';


@Component({
  selector: 'byte-blocks',
  imports: [ByteHref, Offices],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (b of blocks(); track $index) {
      @switch (b.t) {
        @case ('eyebrow') { <p class="eyebrow">{{ b.text }}</p> }
        @case ('h') {
          @if (b.level <= 2) { <h2 [id]="b.id || null" class="block-h2">{{ b.text }}</h2> }
          @else if (b.level === 3) { <h3 [id]="b.id || null">{{ b.text }}</h3> }
          @else { <h4 [id]="b.id || null">{{ b.text }}</h4> }
        }
        @case ('p') {
          @if (b.href) { <p><a [byteHref]="b.href">{{ b.text }}</a></p> } @else { <p>{{ b.text }}</p> }
        }
        @case ('img') {
          <figure class="figure">
            <img [src]="b.src" [alt]="b.alt" loading="lazy" decoding="async" />
            @if (b.caption) { <figcaption>{{ b.caption }}</figcaption> }
          </figure>
        }
        @case ('cards') {
          <div class="cards" [class]="'cards cols-' + cols(b.items.length)">
            @for (c of b.items; track $index) {
              @if (c.href) {
                <a class="card card-link" [id]="c.id || null" [byteHref]="c.href">
                  <h3>{{ c.title }}</h3>
                  @if (c.text) { <p>{{ c.text }}</p> }
                  <span class="card-arrow" aria-hidden="true">→</span>
                </a>
              } @else {
                <article class="card" [id]="c.id || null">
                  <h3>{{ c.title }}</h3>
                  @if (c.text) { <p>{{ c.text }}</p> }
                </article>
              }
            }
          </div>
        }
        @case ('list') {
          @if (b.ordered) {
            <ol class="steps">
              @for (c of b.items; track $index) {
                <li><span class="step-n" aria-hidden="true">{{ pad($index + 1) }}</span><h3>{{ c.title }}</h3>@if (c.text) {<p>{{ c.text }}</p>}</li>
              }
            </ol>
          } @else {
            <ul class="checks">
              @for (c of b.items; track $index) {
                <li><strong>{{ c.title }}</strong>@if (c.text) { <span>{{ c.text }}</span> }</li>
              }
            </ul>
          }
        }
        @case ('chips') {
          <ul class="chips">
            @for (c of b.items; track $index) {
              <li>@if (c.href) { <a [byteHref]="c.href">{{ c.label }}</a> } @else { {{ c.label }} }</li>
            }
          </ul>
        }
        @case ('offices') { <byte-offices [lang]="lang()" /> }
        @case ('cta_group') {
          <div class="actions">
            @for (c of b.items; track $index) {
              <a [class]="c.primary ? 'btn btn-primary' : 'btn btn-ghost'" [byteHref]="c.href">{{ c.label }}</a>
            }
          </div>
        }
      }
    }
  `,
})
export class Blocks {
  readonly blocks = input.required<Block[]>();
  readonly lang = input<Lang>('es');
  protected cols(n: number): number { return n >= 4 ? 4 : Math.max(n, 1); }
  protected pad(n: number): string { return String(n).padStart(2, '0'); }
}
