import chromeJson from './data/chrome.json';
import pagesJson from './data/pages.json';
import homeJson from './data/home.json';
import phoneJson from './data/phone-countries.json';
import { Chrome, HomeData, Lang, Page, PhoneCountries } from './models';

export const CHROME = chromeJson as unknown as Record<Lang, Chrome>;
export const PAGES = pagesJson as unknown as Page[];
export const HOME = homeJson as unknown as Record<Lang, HomeData>;
export const PHONE_COUNTRIES = phoneJson as unknown as PhoneCountries;

/** Textos de interfaz que existen en el sitio actual (ES/EN). */
export const UI: Record<Lang, { skip: string; home: string }> = {
  es: { skip: 'Saltar al contenido', home: '/' },
  en: { skip: 'Skip to content', home: '/en' },
};

export function langOf(url: string): Lang {
  return /^\/en(\/|#|\?|$)/.test(url) ? 'en' : 'es';
}

export function pageByPath(path: string): Page | undefined {
  return PAGES.find((p) => p.path === path);
}
