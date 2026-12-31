import { beforeEach, describe, expect, it } from 'vitest';
import { emptyDeck } from '../rooms/slides/model';
import { emptyNote } from '../rooms/notes/model';
import { resetOfficeDb } from './db';
import { deleteDeck, listDecks, resetDeckCache, saveDeck } from './decks';
import { deleteNote, listNotes, resetNoteCache, saveNote } from './notes';
import { resetDeskCache } from './workbooks';
import { resetDocumentCache } from './documents';

describe('deck and note store', () => {
  beforeEach(async () => {
    resetDeskCache();
    resetDocumentCache();
    resetDeckCache();
    resetNoteCache();
    await resetOfficeDb();
  });

  it('saves a deck and reads it back', async () => {
    const deck = emptyDeck('Briefing');
    deck.slides[0]!.title = 'Hello';
    await saveDeck(deck);
    const loaded = await listDecks();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.title).toBe('Briefing');
    expect(loaded[0]?.slides[0]?.title).toBe('Hello');
    await deleteDeck(deck.id);
    expect(await listDecks()).toHaveLength(0);
  });

  it('saves a note and reads it back', async () => {
    const note = emptyNote('Reminder');
    note.body = 'Stay local';
    note.tags = ['desk'];
    await saveNote(note);
    const loaded = await listNotes();
    expect(loaded[0]?.body).toBe('Stay local');
    expect(loaded[0]?.tags).toEqual(['desk']);
    await deleteNote(note.id);
    expect(await listNotes()).toHaveLength(0);
  });
});
