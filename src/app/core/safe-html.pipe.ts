import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** Solo para los íconos SVG decorativos que vienen del propio repositorio (nunca contenido de usuarios). */
@Pipe({ name: 'trustedSvg' })
export class TrustedSvgPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);
  transform(value: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(value);
  }
}
