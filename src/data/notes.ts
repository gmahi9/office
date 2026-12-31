import { cloneData } from '../domain/types';
import { emptyNote, type NoteModel } from '../rooms/notes/model';
import { officeDb } from './db';
import { getMeta, setMeta } from './workbooks';

export async function listNotes(): Promise<NoteModel[]> {
  const db = await officeDb();
  const all = await db.getAll('notes');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveNote(model: NoteModel): Promise<void> {
  const db = await officeDb();
  await db.put('notes', cloneData(model));
}

export async function deleteNote(id: string): Promise<void> {
  const db = await officeDb();
  await db.delete('notes', id);
}

let noteBoot: Promise<NoteModel[]> | null = null;

export function loadNotes(): Promise<NoteModel[]> {
  if (!noteBoot) noteBoot = bootNotes();
  return noteBoot.then((notes) => notes.map((note) => cloneData(note)));
}

export function resetNoteCache(): void {
  noteBoot = null;
}

async function bootNotes(): Promise<NoteModel[]> {
  const existing = await listNotes();
  const seeded = await getMeta('noteSeeded');
  if (!seeded && existing.length === 0) {
    const sample = sampleNote();
    await saveNote(sample);
    await setMeta('noteSeeded', '1');
    return [sample];
  }
  if (!seeded) await setMeta('noteSeeded', '1');
  return existing;
}

function sampleNote(): NoteModel {
  const note = emptyNote('Desk reminder', 360, 320);
  note.id = 'note_desk_reminder';
  note.pinned = true;
  note.tags = ['desk', 'today'];
  note.body = 'Keep the **pipeline** current.\n\n- [ ] Confirm the shortlist\n- [x] Seed the sample workbook';
  note.items = [
    { id: 'check_shortlist', text: 'Confirm the shortlist', done: false },
    { id: 'check_print', text: 'Print the briefing if needed', done: false },
  ];
  return note;
}
