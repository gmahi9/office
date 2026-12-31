import { cloneData } from '../domain/types';
import { emptyDeck, type DeckModel } from '../rooms/slides/model';
import { officeDb } from './db';
import { getMeta, setMeta } from './workbooks';

export async function listDecks(): Promise<DeckModel[]> {
  const db = await officeDb();
  const all = await db.getAll('decks');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveDeck(model: DeckModel): Promise<void> {
  const db = await officeDb();
  await db.put('decks', cloneData(model));
}

export async function deleteDeck(id: string): Promise<void> {
  const db = await officeDb();
  await db.delete('decks', id);
}

let deckBoot: Promise<DeckModel[]> | null = null;

export function loadDecks(): Promise<DeckModel[]> {
  if (!deckBoot) deckBoot = bootDecks();
  return deckBoot.then((decks) => decks.map((deck) => cloneData(deck)));
}

export function resetDeckCache(): void {
  deckBoot = null;
}

async function bootDecks(): Promise<DeckModel[]> {
  const existing = await listDecks();
  const seeded = await getMeta('deckSeeded');
  if (!seeded && existing.length === 0) {
    const sample = sampleDeck();
    await saveDeck(sample);
    await setMeta('deckSeeded', '1');
    return [sample];
  }
  if (!seeded) await setMeta('deckSeeded', '1');
  return existing;
}

function sampleDeck(): DeckModel {
  const deck = emptyDeck('Studio briefing', 28, 320);
  deck.id = 'deck_studio_briefing';
  deck.slides = [
    {
      id: 'slide_title',
      layout: 'title',
      title: 'Studio briefing',
      subtitle: 'AI TEK SOLUTIONS',
      body: '',
      bodyRight: '',
      image: '',
      caption: '',
    },
    {
      id: 'slide_points',
      layout: 'title-bullets',
      title: 'On this desk',
      subtitle: '',
      body: 'Sheets hold the pipeline\nDocs hold the brief\nSlides stay on this device',
      bodyRight: '',
      image: '',
      caption: '',
    },
    {
      id: 'slide_split',
      layout: 'two-column',
      title: 'This week',
      subtitle: '',
      body: 'Finish the shortlist\nShare the rate card',
      bodyRight: 'Keep files in this browser\nPrint the deck to PDF',
      image: '',
      caption: '',
    },
  ];
  return deck;
}
