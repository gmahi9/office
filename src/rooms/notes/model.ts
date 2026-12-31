import { cloneData } from '../../domain/types';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface NoteModel {
  id: string;
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
  items: ChecklistItem[];
  createdAt: number;
  updatedAt: number;
  x: number;
  y: number;
}

export function emptyNote(title = 'Untitled', x = 80, y = 80): NoteModel {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title,
    body: '',
    tags: [],
    pinned: false,
    items: [],
    createdAt: now,
    updatedAt: now,
    x,
    y,
  };
}

export function cloneNote(note: NoteModel): NoteModel {
  return cloneData(note);
}

export function previewNote(note: NoteModel): string {
  const checklist = note.items.map((item) => `${item.done ? '☑' : '☐'} ${item.text}`).join(' ');
  const text = [note.body.replace(/\s+/g, ' ').trim(), checklist].filter(Boolean).join(' · ');
  return text.slice(0, 140) || 'Empty note';
}

export function normalizeTag(tag: string): string {
  return tag.trim().replace(/\s+/g, ' ').slice(0, 32);
}
