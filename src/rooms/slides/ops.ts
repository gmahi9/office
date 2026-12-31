import { cloneDeck, emptySlide, isSlideLayout, isSlideTheme, type DeckModel, type Slide, type SlideLayout, type SlideTheme } from './model';

function touch(deck: DeckModel): DeckModel {
  deck.updatedAt = Date.now();
  return deck;
}

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.max(0, Math.min(index, length - 1));
}

export function addSlide(deck: DeckModel, layout: SlideLayout = 'title-bullets', afterIndex?: number): { deck: DeckModel; index: number } {
  const next = cloneDeck(deck);
  const slide = emptySlide(layout);
  const at = afterIndex == null ? next.slides.length : clampIndex(afterIndex, next.slides.length) + 1;
  next.slides.splice(at, 0, slide);
  return { deck: touch(next), index: at };
}

export function duplicateSlide(deck: DeckModel, index: number): { deck: DeckModel; index: number } {
  const next = cloneDeck(deck);
  const source = next.slides[clampIndex(index, next.slides.length)];
  if (!source) return { deck: next, index: 0 };
  const copy: Slide = { ...source, id: crypto.randomUUID() };
  const at = clampIndex(index, next.slides.length) + 1;
  next.slides.splice(at, 0, copy);
  return { deck: touch(next), index: at };
}

export function deleteSlide(deck: DeckModel, index: number): { deck: DeckModel; index: number } {
  const next = cloneDeck(deck);
  if (next.slides.length <= 1) return { deck: next, index: 0 };
  const at = clampIndex(index, next.slides.length);
  next.slides.splice(at, 1);
  return { deck: touch(next), index: clampIndex(at, next.slides.length) };
}

export function reorderSlides(deck: DeckModel, from: number, to: number): DeckModel {
  const next = cloneDeck(deck);
  if (next.slides.length < 2) return next;
  const start = clampIndex(from, next.slides.length);
  const end = clampIndex(to, next.slides.length);
  if (start === end) return next;
  const [moved] = next.slides.splice(start, 1);
  if (!moved) return next;
  next.slides.splice(end, 0, moved);
  return touch(next);
}

export function updateSlide(deck: DeckModel, index: number, patch: Partial<Slide>): DeckModel {
  const next = cloneDeck(deck);
  const at = clampIndex(index, next.slides.length);
  const slide = next.slides[at];
  if (!slide) return next;
  const layout = patch.layout && isSlideLayout(patch.layout) ? patch.layout : slide.layout;
  next.slides[at] = { ...slide, ...patch, id: slide.id, layout };
  return touch(next);
}

export function setDeckTheme(deck: DeckModel, theme: SlideTheme): DeckModel {
  if (!isSlideTheme(theme) || deck.theme === theme) return cloneDeck(deck);
  const next = cloneDeck(deck);
  next.theme = theme;
  return touch(next);
}

export function setSlideImage(deck: DeckModel, index: number, image: string): DeckModel {
  return updateSlide(deck, index, { image });
}

export function renameDeck(deck: DeckModel, title: string): DeckModel {
  const next = cloneDeck(deck);
  next.title = title;
  return touch(next);
}
