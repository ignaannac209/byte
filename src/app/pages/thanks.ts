import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ByteHref } from '../core/href.directive';
import { Lang } from '../models';
@Component({
  selector: 'byte-thanks',
  imports: [ByteHref],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="wrap narrow">
        <h1>{{ lang() === 'es' ? '¡Gracias por contactarnos!' : 'Thanks for reaching out!' }}</h1>
        <p>{{ lang() === 'es' ? 'Recibimos tu mensaje y nuestro equipo se pondrá en contacto contigo a la brevedad.' : 'We’ve received your message, and our team will be in touch shortly.' }}</p>
        <a class="btn btn-primary" [byteHref]="lang() === 'es' ? '/' : '/en'">{{ lang() === 'es' ? 'Volver al inicio' : 'Back to home' }}</a>
      </div>
    </section>
  `,
})
export class ThanksComponent {
  readonly lang = input<Lang>('es');
}
