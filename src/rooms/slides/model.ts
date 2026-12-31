import { cloneData } from '../../domain/types';

export const SLIDE_LAYOUTS = ['title', 'title-bullets', 'two-column', 'image-caption'] as const;
export type SlideLayout = (typeof SLIDE_LAYOUTS)[number];

export const SLIDE_THEMES = ['sky', 'ink', 'frost', 'night'] as const;
export type SlideTheme = (typeof SLIDE_THEMES)[number];

export interface Slide {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle: string;
  body: string;
  bodyRight: string;
  image: string;
  caption: string;
}

export interface DeckModel {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  x: number;
  y: number;
  theme: SlideTheme;
  slides: Slide[];
}

export const LAYOUT_LABELS: Record<SlideLayout, string> = {
  title: 'Title',
  'title-bullets': 'Title and bullets',
  'two-column': 'Two column',
  'image-caption': 'Image and caption',
};

export const THEME_LABELS: Record<SlideTheme, string> = {
  sky: 'Sky',
  ink: 'Ink',
  frost: 'Frost',
  night: 'Night',
};

export function emptySlide(layout: SlideLayout = 'title-bullets'): Slide {
  return {
    id: crypto.randomUUID(),
    layout,
    title: layout === 'title' ? 'Title' : 'Slide title',
    subtitle: layout === 'title' ? 'Subtitle' : '',
    body: layout === 'title-bullets' ? 'First point\nSecond point\nThird point' : layout === 'two-column' ? 'Left column' : '',
    bodyRight: layout === 'two-column' ? 'Right column' : '',
    image: '',
    caption: layout === 'image-caption' ? 'Caption' : '',
  };
}

export function emptyDeck(title = 'Untitled', x = 80, y = 80): DeckModel {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title,
    createdAt: now,
    updatedAt: now,
    x,
    y,
    theme: 'sky',
    slides: [emptySlide('title'), emptySlide('title-bullets')],
  };
}

export function cloneDeck(deck: DeckModel): DeckModel {
  return cloneData(deck);
}

export function previewDeck(deck: DeckModel): string {
  const first = deck.slides[0];
  if (!first) return 'Empty deck';
  return [first.title, first.subtitle || first.body].filter(Boolean).join(' — ').slice(0, 140);
}

export function bulletsOf(body: string): string[] {
  return body.split('\n').map((line) => line.replace(/^\s*[-*]\s+/, '').trimEnd());
}

export function isSlideLayout(value: string): value is SlideLayout {
  return (SLIDE_LAYOUTS as readonly string[]).includes(value);
}

export function isSlideTheme(value: string): value is SlideTheme {
  return (SLIDE_THEMES as readonly string[]).includes(value);
}
