import { describe, expect, it } from 'vitest';
import { emptyDeck } from './model';
import { addSlide, deleteSlide, duplicateSlide, reorderSlides, setDeckTheme, updateSlide } from './ops';

describe('slide deck operations', () => {
  it('adds, duplicates, reorders, and deletes slides', () => {
    let deck = emptyDeck('Pitch');
    expect(deck.slides).toHaveLength(2);
    const added = addSlide(deck, 'two-column', 0);
    deck = added.deck;
    expect(deck.slides).toHaveLength(3);
    expect(deck.slides[1]?.layout).toBe('two-column');
    const copy = duplicateSlide(deck, 1);
    deck = copy.deck;
    expect(deck.slides).toHaveLength(4);
    expect(deck.slides[2]?.layout).toBe('two-column');
    expect(deck.slides[2]?.id).not.toBe(deck.slides[1]?.id);
    deck = reorderSlides(deck, 2, 0);
    expect(deck.slides[0]?.layout).toBe('two-column');
    const removed = deleteSlide(deck, 0);
    deck = removed.deck;
    expect(deck.slides).toHaveLength(3);
  });

  it('keeps the last slide and can change layout and theme', () => {
    let deck = emptyDeck('Solo');
    deck = deleteSlide(deck, 0).deck;
    deck = deleteSlide(deck, 0).deck;
    expect(deck.slides).toHaveLength(1);
    deck = updateSlide(deck, 0, { layout: 'image-caption', title: 'Photo', caption: 'Sky' });
    expect(deck.slides[0]?.layout).toBe('image-caption');
    expect(deck.slides[0]?.caption).toBe('Sky');
    deck = setDeckTheme(deck, 'night');
    expect(deck.theme).toBe('night');
  });
});
