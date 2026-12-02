import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ByteHref } from '../core/href.directive';
import { CHROME } from '../content';
import { Lang } from '../models';

@Component({
  selector: 'byte-footer',
  imports: [ByteHref],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="site-footer">
      <div class="wrap">
        <div class="footer-top">
          <div class="footer-brand">
            <a [byteHref]="lang() === 'en' ? '/en' : '/'" [attr.aria-label]="f().logoLabel">
              <img src="/assets/logo-byte-blanco.png" alt="BYTE" width="110" height="93" loading="lazy" />
            </a>
            <div>
              <p class="footer-eyebrow">{{ f().eyebrow }}</p>
              <h2>{{ f().title }}</h2>
              <p>{{ f().text }}</p>
            </div>
          </div>
          <div class="footer-contact">
            <h2>{{ f().contactTitle }}</h2>
            <a [byteHref]="'mailto:' + f().email">{{ f().email }}</a>
            <a [byteHref]="f().support.href">{{ f().support.label }}</a>
          </div>
        </div>

        <div class="footer-industries">
          @for (g of f().industries; track g.href) {
            <section>
              <h3><a [byteHref]="g.href">{{ g.label }}</a></h3>
              <ul>
                @for (l of g.links; track l.href) {
                  <li><a [byteHref]="l.href">{{ l.label }}</a></li>
                }
              </ul>
              <a class="footer-all" [byteHref]="g.href">{{ g.viewLabel }} →</a>
            </section>
          }
        </div>

        <div class="footer-bottom">
          <p>{{ f().copyright }}</p>
          <nav>
            @for (l of f().bottomLinks; track l.href) {
              <a [byteHref]="l.href">{{ l.label }}</a>
            }
          </nav>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly lang = input.required<Lang>();
  protected readonly f = computed(() => CHROME[this.lang()].footer);
}
