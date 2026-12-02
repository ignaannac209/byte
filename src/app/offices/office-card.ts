import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, OnInit, AfterViewInit, computed, inject, input, signal, viewChild } from '@angular/core';
import type { Map as MapboxMap } from 'mapbox-gl/esm';
import { hasMapboxToken, loadMapbox } from '../core/mapbox';
import { Lang } from '../models';
import { Office } from './offices.data';

const MAP_STYLE = 'mapbox://styles/mapbox/streets-v12';
const BRAND_BLUE = '#0f5ba8';

@Component({
  selector: 'byte-office-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="office">
      <div class="office-map">
        <div #mapEl class="office-map-canvas" role="region" [attr.aria-label]="mapLabel()"></div>
        @if (noToken()) {
          <a class="office-map-fallback" target="_blank" rel="noopener" [attr.href]="osmUrl()">
            {{ lang() === 'es' ? 'Ver en el mapa' : 'View on map' }}
          </a>
        }
      </div>
      <div class="office-body">
        <h3>{{ office().city }}</h3>
        <p class="office-country">{{ office().country[lang()] }}</p>
        <p class="office-address">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
          <span>{{ office().address }}</span>
        </p>
      </div>
    </article>
  `,
})
export class OfficeCard implements AfterViewInit {
  readonly office = input.required<Office>();
  readonly lang = input.required<Lang>();

  private readonly mapEl = viewChild.required<ElementRef<HTMLElement>>('mapEl');
  private readonly destroyRef = inject(DestroyRef);

  protected readonly noToken = signal(!hasMapboxToken());
  protected readonly mapLabel = computed(() => (this.lang() === 'es' ? `Mapa de ${this.office().city}` : `Map of ${this.office().city}`));
  protected readonly osmUrl = computed(() => {
    const [lng, lat] = this.office().coordinates;
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
  });

  private map: MapboxMap | null = null;
  private observer: IntersectionObserver | null = null;
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.observer?.disconnect();
      this.map?.remove(); 
      this.map = null;
    });
  }

  ngAfterViewInit(): void {
    if (this.noToken()) {
      console.warn('[Mapbox] Falta environment.mapboxToken (token público "pk."). Ver README.');
      return;
    }
    // Mapbox cobra por "map load": solo se inicializa el mapa cuando la tarjeta está por entrar en pantalla.
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.observer?.disconnect();
          void this.initMap();
        }
      },
      { rootMargin: '200px' },
    );
    this.observer.observe(this.mapEl().nativeElement);
  }

  private async initMap(): Promise<void> {
    const mapboxgl = await loadMapbox();
    if (this.destroyed) return;
    const o = this.office();
    const map = new mapboxgl.Map({
      container: this.mapEl().nativeElement,
      style: MAP_STYLE,
      center: o.coordinates,
      zoom: o.precise ? 14.5 : 12,
    });
    map.on('error', (event) => console.error('[Mapbox]', event.error));
    map.scrollZoom.disable();
    map.dragPan.disable();
    map.boxZoom.disable();
    map.dragRotate.disable();
    map.keyboard.disable();
    map.doubleClickZoom.disable();
    map.touchZoomRotate.disable();
    map.touchPitch.disable();
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    new mapboxgl.Marker({ color: BRAND_BLUE }).setLngLat(o.coordinates).addTo(map);
    this.map = map;
  }
}
