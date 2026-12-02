import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Header } from './layout/header';
import { Footer } from './layout/footer';
import { UI, langOf } from './content';

@Component({
  selector: 'byte-root',
  imports: [RouterOutlet, Header, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#contenido" (click)="focusMain($event)">{{ ui().skip }}</a>
    <byte-header [lang]="lang()" />
    <main id="contenido" tabindex="-1"><router-outlet /></main>
    <byte-footer [lang]="lang()" />
  `,
})
export class App {
  private readonly router = inject(Router);
  protected readonly lang = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => langOf(this.router.url))),
    { initialValue: langOf(typeof location === 'undefined' ? '/' : location.pathname) },
  );
  protected readonly ui = computed(() => UI[this.lang()]);

  constructor() {
    effect(() => { document.documentElement.lang = this.lang(); });
  }

  protected focusMain(event: Event): void {
    event.preventDefault();
    document.getElementById('contenido')?.focus();
  }
}
