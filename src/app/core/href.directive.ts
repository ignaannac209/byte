import { Directive, HostListener, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Enlaces internos y externos con una sola directiva.
 * - Rutas internas ("/jteller", "/en#contact") conservan un href real (clic derecho, nueva pestaña)
 *   y navegan con el Router sin recargar.
 * - mailto:, tel: y https:// funcionan como enlaces normales.
 */
@Directive({
  selector: 'a[byteHref]',
  host: {
    '[attr.href]': 'resolved()',
    '[attr.target]': 'external() && isHttp() ? "_blank" : null',
    '[attr.rel]': 'external() && isHttp() ? "noopener" : null',
  },
})
export class ByteHref {
  private readonly router = inject(Router);
  readonly byteHref = input<string | null | undefined>(null);

  protected readonly resolved = computed(() => this.byteHref() ?? null);
  protected readonly external = computed(() => !(this.byteHref() ?? '/').startsWith('/'));
  protected readonly isHttp = computed(() => /^https?:/.test(this.byteHref() ?? ''));

  /**
   * Abre el cliente de correo (mailto). Si el equipo no tiene uno configurado la página no pierde el foco,
   * y entonces se abre Gmail con el mensaje nuevo dirigido al mismo correo.
   */
  private openMail(href: string): void {
    const to = href.slice(7).split('?')[0];
    setTimeout(() => {
      if (document.visibilityState === 'visible' && document.hasFocus()) {
        window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`, '_blank', 'noopener');
      }
    }, 900);
  }

  @HostListener('click', ['$event'])
  protected onClick(event: MouseEvent): void {
    const href = this.byteHref();
    if (href?.startsWith('mailto:')) return this.openMail(href);
    if (!href || this.external()) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
