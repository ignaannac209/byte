import { PAGES } from '../content';
import { Lang } from '../models';

export interface SearchHit { title: string; href: string; description: string; }

const norm = (v: string) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

/** Buscador local sobre las páginas reales del sitio (título + meta descripción). */
export function searchSite(query: string, lang: Lang): SearchHit[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const scored: { hit: SearchHit; score: number }[] = [];
  for (const p of PAGES) {
    if (p.lang !== lang || p.path === '/' || p.path === '/en') continue;
    const title = p.title.split('|')[0].trim();
    const t = norm(title);
    const d = norm(p.description);
    let score = 0;
    if (t === q) score = 100;
    else if (t.startsWith(q)) score = 70;
    else if (t.includes(q)) score = 50;
    else if (d.includes(q)) score = 20;
    if (score) scored.push({ hit: { title, href: p.path, description: p.description }, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 8).map((s) => s.hit);
}
