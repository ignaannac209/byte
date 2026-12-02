import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { Lang } from '../models';

const T: Record<Lang, { prev: string; next: string; go: (n: number) => string; label: string; pause: string; play: string }> = {
  es: { prev: 'Anterior', next: 'Siguiente', go: (n) => `Ir a la tarjeta ${n}`, label: 'Carrusel', pause: 'Pausar movimiento automático', play: 'Reanudar movimiento automático' },
  en: { prev: 'Previous', next: 'Next', go: (n) => `Go to card ${n}`, label: 'Carousel', pause: 'Pause automatic movement', play: 'Resume automatic movement' },
};

const ARROW_L = 'M15 5l-7 7 7 7';
const ARROW_R = 'M9 5l7 7-7 7';

/**
 * Carrusel deslizable (scroll-snap) con flechas y puntos.
 * - mode="scroll": en escritorio/tablet los hijos usan la grilla de `trackClass`; en móvil (≤ 760 px) pasan a carrusel.
 * - mode="cover": carrusel en todos los tamaños, con la tarjeta central destacada y las laterales atenuadas.
 * - autoplayMs > 0: avanza solo; se detiene al pasar el mouse o enfocar, con la pestaña oculta, fuera de pantalla,
 *   con "reducir movimiento" activo o con el botón de pausa.
 */
@Component({
  selector: 'byte-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="car" [class.car-cover]="cover()" role="group" aria-roledescription="carousel" [attr.aria-label]="t().label"
         (mouseenter)="hover = true" (mouseleave)="hover = false" (focusin)="onFocusIn($event)" (focusout)="focused = false">
      @if (cover() && count() > 1) {
        <button type="button" class="car-btn car-side car-side-prev" [attr.aria-label]="t().prev" (click)="step(-1)">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="arrowL" /></svg>
        </button>
      }
      <div #track [class]="'car-track ' + trackClass()" (scroll)="update()" tabindex="-1">
        <ng-content />
      </div>
      @if (cover() && count() > 1) {
        <button type="button" class="car-btn car-side car-side-next" [attr.aria-label]="t().next" (click)="step(1)">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="arrowR" /></svg>
        </button>
      }
      @if (count() > 1) {
        <div class="car-controls">
          <button type="button" class="car-btn car-row" [attr.aria-label]="t().prev" [disabled]="!cover() && index() === 0" (click)="step(-1)">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="arrowL" /></svg>
          </button>
          <div class="car-dots">
            @for (d of dots(); track d) {
              <button type="button" class="car-dot" [class.on]="d === index()" [attr.aria-label]="t().go(d + 1)" [attr.aria-current]="d === index() ? 'true' : null" (click)="go(d)"></button>
            }
          </div>
          <button type="button" class="car-btn car-row" [attr.aria-label]="t().next" [disabled]="!cover() && index() === count() - 1" (click)="step(1)">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="arrowR" /></svg>
          </button>
          @if (autoplayMs() > 0) {
            <button type="button" class="car-pause" [attr.aria-label]="userPaused() ? t().play : t().pause" [attr.aria-pressed]="userPaused()" (click)="userPaused.set(!userPaused())">
              @if (userPaused()) {
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              } @else {
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
              }
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class Carousel implements AfterViewInit {
  readonly trackClass = input('');
  readonly lang = input<Lang>('es');
  readonly mode = input<'scroll' | 'cover'>('scroll');
  readonly autoplayMs = input(0);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly cover = computed(() => this.mode() === 'cover');
  protected readonly count = signal(0);
  protected readonly index = signal(0);
  protected readonly dots = signal<number[]>([]);
  protected readonly userPaused = signal(false);
  protected readonly arrowL = ARROW_L;
  protected readonly arrowR = ARROW_R;
  protected t = () => T[this.lang()];

  protected hover = false;
  protected focused = false;
  private visible = true;
  private mutations: MutationObserver | null = null;
  private io: IntersectionObserver | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.mutations?.disconnect();
      this.io?.disconnect();
      if (this.timer) clearInterval(this.timer);
    });
  }

  ngAfterViewInit(): void {
    const el = this.track().nativeElement;
    this.recount(false);
    // Si cambian las tarjetas (p. ej. filtro del portafolio) se recalcula y se vuelve a la primera.
    this.mutations = new MutationObserver(() => this.recount(true));
    this.mutations.observe(el, { childList: true });

    if (this.autoplayMs() > 0) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.userPaused.set(true);
      this.io = new IntersectionObserver((entries) => (this.visible = entries.some((e) => e.isIntersecting)), { threshold: 0.35 });
      this.io.observe(this.host.nativeElement);
      this.timer = setInterval(() => {
        if (this.userPaused() || this.hover || this.focused || !this.visible || document.hidden || this.count() < 2) return;
        this.step(1);
      }, this.autoplayMs());
    }
  }

  /** Solo el foco de teclado detiene el avance; el clic con el mouse deja el foco en el botón y no debe frenarlo. */
  protected onFocusIn(e: FocusEvent): void {
    this.focused = (e.target as HTMLElement).matches(':focus-visible');
  }

  private recount(reset: boolean): void {
    const el = this.track().nativeElement;
    const n = el.children.length;
    this.count.set(n);
    this.dots.set(Array.from({ length: n }, (_, i) => i));
    if (reset) el.scrollTo({ left: 0 });
    this.update();
  }

  protected update(): void {
    const el = this.track().nativeElement;
    const kids = el.children;
    if (kids.length < 2) { this.index.set(0); return; }
    const step = (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft;
    const i = step > 0 ? Math.min(kids.length - 1, Math.max(0, Math.round(el.scrollLeft / step))) : 0;
    this.index.set(i);
    for (let k = 0; k < kids.length; k++) kids[k].classList.toggle('is-active', k === i);
  }

  /** Avanza o retrocede; en modo "cover" da la vuelta al llegar a los extremos. */
  protected step(delta: number): void {
    const n = this.count();
    const next = this.index() + delta;
    this.go(this.cover() ? (next + n) % n : next);
  }

  protected go(i: number): void {
    const el = this.track().nativeElement;
    const kids = el.children;
    const target = kids[Math.min(kids.length - 1, Math.max(0, i))] as HTMLElement | undefined;
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: target.offsetLeft - (kids[0] as HTMLElement).offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  }
}
