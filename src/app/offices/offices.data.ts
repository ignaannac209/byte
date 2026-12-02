import { Lang } from '../models';

export interface Office {
  id: string;
  city: string;
  country: Record<Lang, string>;
  address: string;
  /** Formato Mapbox: [longitud, latitud]. */
  coordinates: [number, number];
  /** true = dirección exacta (zoom cercano); false = ubicación de referencia central. */
  precise: boolean;
}

export const OFFICES: Office[] = [
  { id: 'fraijanes', city: 'Fraijanes', country: { es: 'Guatemala', en: 'Guatemala' }, address: 'Residenciales San Jose, San José Pinula', coordinates: [-90.4115553, 14.5227321], precise: true },
  { id: 'bogota', city: 'Bogotá', country: { es: 'Colombia', en: 'Colombia' }, address: 'Calle 72 con Carrera 101, Álamos, Bogotá', coordinates: [-74.1173292, 4.7046963], precise: true },
  { id: 'lima', city: 'Lima', country: { es: 'Perú', en: 'Peru' }, address: 'C. Germán Schreiber Gulsmanco 246, San Isidro 15047, Perú', coordinates: [-77.0268, -12.0968], precise: true },
  { id: 'tegucigalpa', city: 'Tegucigalpa', country: { es: 'Honduras', en: 'Honduras' }, address: '3RJ2+QR3, Col. Altos de Miramonte, Tegucigalpa, Francisco Morazán', coordinates: [-87.2169984, 14.081894], precise: true },
  { id: 'san-salvador', city: 'San Salvador', country: { es: 'El Salvador', en: 'El Salvador' }, address: 'San Salvador, El Salvador', coordinates: [-89.2182, 13.6929], precise: false },
  { id: 'santo-domingo', city: 'Santo Domingo', country: { es: 'República Dominicana', en: 'Dominican Republic' }, address: 'Santo Domingo, República Dominicana', coordinates: [-69.9312, 18.4861], precise: false },
];
