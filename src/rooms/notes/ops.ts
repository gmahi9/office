import { cloneNote, normalizeTag, type ChecklistItem, type NoteModel } from './model';

function touch(note: NoteModel): NoteModel {
  note.updatedAt = Date.now();
  return note;
}

export function sortNotes(notes: NoteModel[]): NoteModel[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function searchNotes(notes: NoteModel[], query: string, tag?: string): NoteModel[] {
  const needle = query.trim().toLowerCase();
  const wanted = tag ? normalizeTag(tag).toLowerCase() : '';
  return sortNotes(notes).filter((note) => {
    if (wanted && !note.tags.some((item) => item.toLowerCase() === wanted)) return false;
    if (!needle) return true;
    const hay = [note.title, note.body, note.tags.join(' '), note.items.map((item) => item.text).join(' ')].join('\n').toLowerCase();
    return hay.includes(needle);
  });
}

export function allTags(notes: NoteModel[]): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const note of notes) {
    for (const tag of note.tags) {
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      tags.push(tag);
    }
  }
  return tags.sort((a, b) => a.localeCompare(b));
}

export function togglePin(note: NoteModel): NoteModel {
  const next = cloneNote(note);
  next.pinned = !next.pinned;
  return touch(next);
}

export function addTag(note: NoteModel, tag: string): NoteModel {
  const clean = normalizeTag(tag);
  if (!clean) return cloneNote(note);
  const next = cloneNote(note);
  if (next.tags.some((item) => item.toLowerCase() === clean.toLowerCase())) return next;
  next.tags = [...next.tags, clean];
  return touch(next);
}

export function removeTag(note: NoteModel, tag: string): NoteModel {
  const next = cloneNote(note);
  next.tags = next.tags.filter((item) => item.toLowerCase() !== tag.toLowerCase());
  return touch(next);
}

export function addChecklistItem(note: NoteModel, text: string): NoteModel {
  const clean = text.trim();
  if (!clean) return cloneNote(note);
  const next = cloneNote(note);
  const item: ChecklistItem = { id: crypto.randomUUID(), text: clean, done: false };
  next.items = [...next.items, item];
  return touch(next);
}

export function toggleChecklistItem(note: NoteModel, id: string): NoteModel {
  const next = cloneNote(note);
  next.items = next.items.map((item) => item.id === id ? { ...item, done: !item.done } : item);
  return touch(next);
}

export function updateChecklistItem(note: NoteModel, id: string, text: string): NoteModel {
  const next = cloneNote(note);
  next.items = next.items.map((item) => item.id === id ? { ...item, text } : item);
  return touch(next);
}

export function removeChecklistItem(note: NoteModel, id: string): NoteModel {
  const next = cloneNote(note);
  next.items = next.items.filter((item) => item.id !== id);
  return touch(next);
}

export function patchNote(note: NoteModel, patch: Partial<Pick<NoteModel, 'title' | 'body' | 'tags' | 'pinned' | 'items'>>): NoteModel {
  const next = cloneNote(note);
  return touch({ ...next, ...patch, id: note.id, createdAt: note.createdAt, x: note.x, y: note.y });
}
