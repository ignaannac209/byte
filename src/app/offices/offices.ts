import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Lang } from '../models';
import { Carousel } from '../core/carousel';
import { OfficeCard } from './office-card';
import { OFFICES } from './offices.data';

@Component({
  selector: 'byte-offices',
  imports: [OfficeCard, Carousel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <byte-carousel trackClass="offices" [lang]="lang()">
      @for (o of offices; track o.id) {
        <byte-office-card [office]="o" [lang]="lang()" />
      }
    </byte-carousel>
  `,
})
export class Offices {
  readonly lang = input.required<Lang>();
  protected readonly offices = OFFICES;
}
