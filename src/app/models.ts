/** Tipos de los datos migrados desde el sitio estático de BYTE (src/app/data/*.json). */

export type Lang = 'es' | 'en';

export interface Link { label: string; href: string | null; }
export interface NavGroup { label: string; href: string; links: { label: string; href: string }[]; viewLabel: string; }

export interface Chrome {
  lang: Lang;
  logoLabel: string;
  menuLabel: string;
  navLabel: string;
  solutionsLabel: string;
  megaKicker: string;
  megaTitle: string;
  megaClose: string;
  groups: NavGroup[];
  navSeq: ('link' | 'solutions')[];
  links: { label: string; href: string; cta: boolean }[];
  langLabel: string;
  footer: {
    logoLabel: string;
    eyebrow: string;
    title: string;
    text: string;
    contactTitle: string;
    email: string;
    support: { label: string; href: string };
    industries: NavGroup[];
    copyright: string;
    bottomLinks: { label: string; href: string }[];
  };
}

export interface CtaItem { t: 'cta'; label: string; href: string | null; primary: boolean; }
export type Block =
  | { t: 'eyebrow'; text: string }
  | { t: 'h'; level: number; text: string; id: string }
  | { t: 'p'; text: string; href: string | null }
  | { t: 'img'; src: string; alt: string; caption: string }
  | { t: 'cards'; items: CardItem[] }
  | { t: 'list'; ordered: boolean; items: CardItem[] }
  | { t: 'chips'; items: Link[] }
  | { t: 'cta_group'; items: CtaItem[] }
  | { t: 'offices' };

export interface CardItem { title: string; text: string; href: string | null; id?: string; }

export interface Section {
  id: string;
  eyebrow: string;
  title: string;
  titleId: string;
  level: number;
  blocks: Block[];
}

export interface SelectOption { value: string; label: string; }
export interface FieldText { label: string; placeholder: string; }

export interface ContactConfig {
  eyebrow: string;
  titleParts: { text: string; em: boolean }[];
  text: string;
  email: string;
  action: string;
  hidden: Record<string, string>;
  fields: Partial<Record<'nombre' | 'email' | 'prefijo' | 'telefono' | 'industria' | 'interes' | 'mensaje', FieldText>>;
  phoneHelp: string;
  industryOptions?: SelectOption[];
  solutionGroups: { label: string; options: SelectOption[] }[];
  solutionOptions: SelectOption[];
  consent?: { before: string; link: { label: string; href: string } | null; after: string };
  submit: string;
}

export interface Page {
  path: string;
  file: string;
  lang: Lang;
  title: string;
  description: string;
  breadcrumb: Link[];
  sections: Section[];
  contact: ContactConfig | null;
  alt: Partial<Record<Lang, string>>;
}

export interface HomeData {
  hero: { eyebrow: string; titleParts: { text: string; em: boolean }[]; lead: string; cta: { label: string; href: string } };
  evidence: { eyebrow: string; title: string; stats: { value: string; label: string }[] };
  industries: {
    id: string; eyebrow: string; title: string; intro: string;
    tiles: { href: string; img: string; alt: string; position: string; title: string; text: string }[];
  };
  portfolio: {
    id: string; eyebrow: string; title: string; intro: string; kicker: string; boardTitle: string; mode: string;
    filterLabel: string;
    filters: { id: string; label: string; statusLabel: string }[];
    statusSuffix: string;
    cards: {
      industries: string[]; category: string; title: string; text: string; routesLabel: string; icon: string;
      routes: { industry: string; label: string; href: string }[];
    }[];
    legend: string[]; note: string;
  };
  capabilities: { id: string; eyebrow: string; title: string; intro: string; items: { icon: string; title: string; text: string }[]; note: string };
  delivery: { id: string; eyebrow: string; title: string; intro: string; steps: { n: string; title: string; text: string }[] };
}

export type PhoneCountries = Record<string, { code: number; lengths: number[] }>;
