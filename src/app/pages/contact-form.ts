import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { ByteHref } from '../core/href.directive';
import { PHONE_COUNTRIES } from '../content';
import { ContactConfig, Lang, SelectOption } from '../models';

type FieldKey = 'nombre' | 'email' | 'telefono' | 'prefijo' | 'industria' | 'interes' | 'mensaje' | 'consent';


const MSG: Record<Lang, Record<string, string>> = {
  es: {
    nombre: 'Escriba su nombre.',
    email: 'Escriba su email corporativo.',
    emailInvalid: 'Escriba un email válido.',
    industria: 'Seleccione una industria.',
    interes: 'Seleccione una solución.',
    mensaje: 'Escriba su mensaje.',
    consent: 'Acepte la política de tratamiento de datos antes de enviar.',
    phoneCountry: 'Seleccione el país del teléfono.',
    phoneChars: 'Ingrese solo números; puede usar espacios, paréntesis o guiones.',
    phoneLength: 'Revise la cantidad de dígitos del teléfono para el país seleccionado, sin incluir el prefijo.',
  },
  en: {
    nombre: 'Please enter your name.',
    email: 'Please enter your business email address.',
    emailInvalid: 'Please enter a valid email address.',
    industria: 'Please select an industry.',
    interes: 'Please select a solution.',
    mensaje: 'Please enter your message.',
    consent: 'Please accept the privacy policy before sending your message.',
    phoneCountry: 'Select the country for this phone number.',
    phoneChars: 'Enter numbers only. Spaces, parentheses and hyphens are allowed.',
    phoneLength: 'Check the number of digits for the selected country. Do not include the country calling code.',
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONTACT_LABELS: Record<Lang, { address: string; phone: string; email: string }> = {
  es: { address: 'Dirección', phone: 'Llámanos', email: 'Email' },
  en: { address: 'Address', phone: 'Call us', email: 'Email' },
};
const WAZE_URL = 'https://ul.waze.com/ul?venue_id=176685201.1766524334.513409&overview=yes&utm_campaign=live_map&utm_source=waze_website&utm_medium=lm_share_location';

@Component({
  selector: 'byte-contact-form',
  imports: [ByteHref],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = config();
    <section class="contact" [id]="anchorId()" aria-labelledby="contact-title">
      <div class="wrap contact-grid">
        <div class="contact-copy">
          <p class="eyebrow eyebrow-gold">{{ c.eyebrow }}</p>
          <h2 id="contact-title">
            @for (p of c.titleParts; track $index) {
              @if (p.em) { <em>{{ p.text }}</em> } @else { {{ p.text }}{{ ' ' }} }
            }
          </h2>
          <p>{{ c.text }}</p>
          <div class="contact-details">
            <div class="contact-detail">
              <span class="contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              </span>
              <span class="contact-info">
                <span class="contact-label">{{ contactLabels().address }}</span>
                <a class="contact-value contact-value-link" [byteHref]="wazeUrl">Fraijanes 1 Avenida 1-78, Zona 1, Fraijanes, Km 17.5 Carretera a San José Pinula / Carretera a El Salvador, Calle Byte / Calle de Olmeca</a>
              </span>
            </div>
            <div class="contact-detail">
              <span class="contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" /></svg>
              </span>
              <span class="contact-info">
                <span class="contact-label">{{ contactLabels().phone }}</span>
                <a class="contact-value contact-value-link" [byteHref]="'tel:+50266485800'">6648-5800</a>
              </span>
            </div>
            <div class="contact-detail">
              <span class="contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
              </span>
              <span class="contact-info">
                <span class="contact-label">{{ contactLabels().email }}</span>
                <a class="contact-value contact-value-link" [byteHref]="'mailto:' + c.email">{{ c.email }}</a>
              </span>
            </div>
          </div>
        </div>

        <form class="contact-form" method="POST" [attr.action]="c.action" [attr.name]="c.hidden['form-name']" novalidate (submit)="onSubmit($event)">
          @for (h of hiddenEntries(); track h[0]) {
            <input type="hidden" [name]="h[0]" [value]="h[1]" />
          }
          <p class="honeypot" aria-hidden="true">
            <label>{{ lang() === 'es' ? 'No completar este campo' : 'Do not fill this field' }}<input name="bot-field" tabindex="-1" autocomplete="off" /></label>
          </p>

          @if (c.fields.nombre; as f) {
            <div class="field">
              <label for="cf-nombre">{{ f.label }}</label>
              <input id="cf-nombre" name="nombre" type="text" autocomplete="name" required [placeholder]="f.placeholder" [value]="nombre()" (input)="nombre.set(val($event))" [attr.aria-invalid]="err('nombre') ? 'true' : null" [attr.aria-describedby]="err('nombre') ? 'cf-nombre-err' : null" />
              @if (err('nombre'); as e) { <p class="field-error" id="cf-nombre-err">{{ e }}</p> }
            </div>
          }
          @if (c.fields.email; as f) {
            <div class="field">
              <label for="cf-email">{{ f.label }}</label>
              <input id="cf-email" name="email" type="email" autocomplete="email" required [placeholder]="f.placeholder" [value]="email()" (input)="email.set(val($event))" [attr.aria-invalid]="err('email') ? 'true' : null" [attr.aria-describedby]="err('email') ? 'cf-email-err' : null" />
              @if (err('email'); as e) { <p class="field-error" id="cf-email-err">{{ e }}</p> }
            </div>
          }

          <div class="field-row">
            @if (c.fields.prefijo; as f) {
              <div class="field">
                <label for="cf-prefijo">{{ f.label }}</label>
                <select id="cf-prefijo" name="prefijo" autocomplete="tel-country-code" (change)="prefijo.set(val($event))" [attr.aria-invalid]="err('prefijo') ? 'true' : null" [attr.aria-describedby]="err('prefijo') ? 'cf-prefijo-err' : 'cf-phone-help'">
                  <option value="" [selected]="!prefijo()">{{ f.placeholder }}</option>
                  @for (o of countries(); track o.value) {
                    <option [value]="o.value" [selected]="o.value === prefijo()">{{ o.label }}</option>
                  }
                </select>
                @if (err('prefijo'); as e) { <p class="field-error" id="cf-prefijo-err">{{ e }}</p> }
              </div>
            }
            @if (c.fields.telefono; as f) {
              <div class="field">
                <label for="cf-telefono">{{ f.label }}</label>
                <input id="cf-telefono" name="telefono" type="tel" inputmode="tel" autocomplete="tel-national" [placeholder]="f.placeholder" [value]="telefono()" (input)="telefono.set(val($event))" aria-describedby="cf-phone-help" [attr.aria-invalid]="err('telefono') ? 'true' : null" />
                @if (err('telefono'); as e) { <p class="field-error">{{ e }}</p> }
              </div>
            }
          </div>
          <p class="field-help" id="cf-phone-help">{{ c.phoneHelp }}</p>

          @if (c.industryOptions; as inds) {
            @if (c.fields.industria; as f) {
              <div class="field">
                <label for="cf-industria">{{ f.label }}</label>
                <select id="cf-industria" name="industria" required (change)="onIndustry(val($event))" [attr.aria-invalid]="err('industria') ? 'true' : null" [attr.aria-describedby]="err('industria') ? 'cf-industria-err' : null">
                  <option value="" [selected]="!industria()">{{ f.placeholder }}</option>
                  @for (o of inds; track o.value) {
                    <option [value]="o.value" [selected]="o.value === industria()">{{ o.label }}</option>
                  }
                </select>
                @if (err('industria'); as e) { <p class="field-error" id="cf-industria-err">{{ e }}</p> }
              </div>
            }
          }
          @if (c.fields.interes; as f) {
            <div class="field">
              <label for="cf-interes">{{ f.label }}</label>
              <select id="cf-interes" name="interes" required (change)="interes.set(val($event))" [attr.aria-invalid]="err('interes') ? 'true' : null" [attr.aria-describedby]="err('interes') ? 'cf-interes-err' : null">
                <option value="" [selected]="!interes()">{{ f.placeholder }}</option>
                @for (o of solutionOptions(); track o.value) {
                  <option [value]="o.value" [selected]="o.value === interes()">{{ o.label }}</option>
                }
              </select>
              @if (err('interes'); as e) { <p class="field-error" id="cf-interes-err">{{ e }}</p> }
            </div>
          }
          @if (c.fields.mensaje; as f) {
            <div class="field">
              <label for="cf-mensaje">{{ f.label }}</label>
              <textarea id="cf-mensaje" name="mensaje" rows="5" required [placeholder]="f.placeholder" [value]="mensaje()" (input)="mensaje.set(val($event))" [attr.aria-invalid]="err('mensaje') ? 'true' : null" [attr.aria-describedby]="err('mensaje') ? 'cf-mensaje-err' : null"></textarea>
              @if (err('mensaje'); as e) { <p class="field-error" id="cf-mensaje-err">{{ e }}</p> }
            </div>
          }
          @if (c.consent; as k) {
            <div class="field consent">
              <label>
                <input type="checkbox" name="acepta-politica" value="Sí" required [checked]="consent()" (change)="consent.set(chk($event))" [attr.aria-invalid]="err('consent') ? 'true' : null" [attr.aria-describedby]="err('consent') ? 'cf-consent-err' : null" />
                <span>{{ k.before }}@if (k.link; as l) {<a [byteHref]="l.href">{{ l.label }}</a>}{{ k.after }}</span>
              </label>
              @if (err('consent'); as e) { <p class="field-error" id="cf-consent-err">{{ e }}</p> }
            </div>
          }
          <button class="btn btn-primary" type="submit">{{ c.submit }}</button>
        </form>
      </div>
    </section>
  `,
})
export class ContactForm implements OnInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly config = input.required<ContactConfig>();
  readonly lang = input.required<Lang>();
  readonly anchorId = input('conversemos');
  protected readonly contactLabels = computed(() => CONTACT_LABELS[this.lang()]);
  protected readonly wazeUrl = WAZE_URL;

  protected readonly nombre = signal('');
  protected readonly email = signal('');
  protected readonly prefijo = signal('');
  protected readonly telefono = signal('');
  protected readonly industria = signal('');
  protected readonly interes = signal('');
  protected readonly mensaje = signal('');
  protected readonly consent = signal(false);
  private readonly submitted = signal(false);

  protected readonly hiddenEntries = computed(() => Object.entries(this.config().hidden));

  protected readonly countries = computed<SelectOption[]>(() => {
    const lang = this.lang();
    const names = new Intl.DisplayNames([lang], { type: 'region' });
    return Object.entries(PHONE_COUNTRIES)
      .map(([region, info]) => ({ value: `${region} +${info.code}`, label: `${names.of(region) ?? region} (+${info.code})` }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  });

  protected readonly solutionOptions = computed<SelectOption[]>(() => {
    const c = this.config();
    if (!c.industryOptions) return c.solutionOptions;
    return c.solutionGroups.find((g) => g.label === this.industria())?.options ?? [];
  });

  ngOnInit(): void {
    const c = this.config();
    const ind = c.hidden['industria_origen'];
    if (ind && c.industryOptions?.some((o) => o.value === ind)) {
      this.industria.set(ind);
      const prod = c.hidden['producto_origen'];
      const match = c.solutionGroups.find((g) => g.label === ind)?.options.find((o) => o.label === prod);
      if (match) this.interes.set(match.value);
    }
  }

  protected val(e: Event): string { return (e.target as HTMLInputElement).value; }
  protected chk(e: Event): boolean { return (e.target as HTMLInputElement).checked; }

  protected onIndustry(v: string): void {
    this.industria.set(v);
    if (!this.solutionOptions().some((o) => o.value === this.interes())) this.interes.set('');
  }

  private errors(): Partial<Record<FieldKey, string>> {
    const m = MSG[this.lang()];
    const c = this.config();
    const e: Partial<Record<FieldKey, string>> = {};
    if (!this.nombre().trim()) e.nombre = m['nombre'];
    if (!this.email().trim()) e.email = m['email'];
    else if (!EMAIL_RE.test(this.email().trim())) e.email = m['emailInvalid'];
    if (c.industryOptions && !this.industria()) e.industria = m['industria'];
    if (!this.interes()) e.interes = m['interes'];
    if (!this.mensaje().trim()) e.mensaje = m['mensaje'];
    if (c.consent && !this.consent()) e.consent = m['consent'];

    const tel = this.telefono().trim();
    if (tel) {
      const region = this.prefijo().split(' ')[0];
      if (!region) e.prefijo = m['phoneCountry'];
      else if (!/^[0-9\s()-]+$/.test(tel)) e.telefono = m['phoneChars'];
      else if (!PHONE_COUNTRIES[region]?.lengths.includes(tel.replace(/\D/g, '').length)) e.telefono = m['phoneLength'];
    }
    return e;
  }

  private readonly live = computed(() => {
    this.nombre(); this.email(); this.prefijo(); this.telefono(); this.industria(); this.interes(); this.mensaje(); this.consent();
    return this.errors();
  });

  protected err(k: FieldKey): string | null {
    return this.submitted() ? (this.live()[k] ?? null) : null;
  }

  protected onSubmit(event: Event): void {
    this.submitted.set(true);
    if (Object.keys(this.live()).length === 0) return;
    event.preventDefault();
    queueMicrotask(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }
}
