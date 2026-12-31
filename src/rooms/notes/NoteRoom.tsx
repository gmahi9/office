import { useMemo, useState } from 'react';
import { renderMarkdown } from './markdown';
import type { NoteModel } from './model';
import {
  addChecklistItem,
  addTag,
  allTags,
  patchNote,
  removeChecklistItem,
  removeTag,
  searchNotes,
  toggleChecklistItem,
  togglePin,
  updateChecklistItem,
} from './ops';

export function NoteRoom({
  notes,
  selectedId,
  onSelect,
  onChange,
  onCreate,
  onDelete,
}: {
  notes: NoteModel[];
  selectedId: string;
  onSelect: (id: string) => void;
  onChange: (note: NoteModel) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [itemDraft, setItemDraft] = useState('');
  const visible = useMemo(() => searchNotes(notes, query, tag || undefined), [notes, query, tag]);
  const tags = useMemo(() => allTags(notes), [notes]);
  const note = notes.find((item) => item.id === selectedId) ?? visible[0] ?? notes[0];
  const preview = note ? renderMarkdown(note.body) : '';

  if (!note) {
    return (
      <section className="room note-room" aria-label="Notes">
        <div className="note-empty">
          <h2>No notes yet</h2>
          <p>Quick notes stay in this browser.</p>
          <button type="button" className="progress-btn idle-btn" onClick={onCreate}>New note</button>
        </div>
      </section>
    );
  }

  return (
    <section className="room note-room" aria-label="Notes">
      <div className="toolbar" role="toolbar" aria-label="Note tools">
        <button type="button" className="tool" onClick={onCreate}>New note</button>
        <button type="button" className={`tool${note.pinned ? ' is-on' : ''}`} onClick={() => onChange(togglePin(note))}>
          {note.pinned ? 'Unpin' : 'Pin'}
        </button>
        <button type="button" className="tool" onClick={() => onDelete(note.id)}>Delete</button>
        <span className="tool-gap" />
        <label className="tool-select grow">
          Search
          <input
            aria-label="Search notes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, body, tags"
          />
        </label>
        <label className="tool-select">
          Tag
          <select aria-label="Filter by tag" value={tag} onChange={(event) => setTag(event.target.value)}>
            <option value="">All tags</option>
            {tags.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div className="note-workspace">
        <ol className="note-list" aria-label="Notes">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`note-card${item.id === note.id ? ' is-active' : ''}${item.pinned ? ' is-pinned' : ''}`}
                onClick={() => onSelect(item.id)}
              >
                <strong>{item.title || 'Untitled'}</strong>
                <span>{item.pinned ? 'Pinned · ' : ''}{new Date(item.updatedAt).toLocaleString()}</span>
                <small>{item.tags.join(' · ') || 'No tags'}</small>
              </button>
            </li>
          ))}
        </ol>
        <div className="note-editor">
          <input
            className="note-title"
            aria-label="Note title"
            value={note.title}
            onChange={(event) => onChange(patchNote(note, { title: event.target.value }))}
          />
          <div className="note-tags">
            {note.tags.map((item) => (
              <button key={item} type="button" className="tag-chip" onClick={() => onChange(removeTag(note, item))}>
                {item} ×
              </button>
            ))}
            <input
              aria-label="Add a tag"
              value={tagDraft}
              placeholder="Add a tag"
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                onChange(addTag(note, tagDraft));
                setTagDraft('');
              }}
            />
          </div>
          <div className="note-split">
            <label>
              Markdown
              <textarea
                aria-label="Note body"
                value={note.body}
                onChange={(event) => onChange(patchNote(note, { body: event.target.value }))}
              />
            </label>
            <div className="note-preview" aria-label="Live preview">
              <p className="note-preview-label">Preview</p>
              {preview ? <div dangerouslySetInnerHTML={{ __html: preview }} /> : <p className="quiet">The preview shows as you type.</p>}
            </div>
          </div>
          <div className="note-checks">
            <h2>Checklist</h2>
            <ul>
              {note.items.map((item) => (
                <li key={item.id}>
                  <label className="check">
                    <input type="checkbox" checked={item.done} onChange={() => onChange(toggleChecklistItem(note, item.id))} />
                    <input
                      aria-label="Checklist item"
                      value={item.text}
                      onChange={(event) => onChange(updateChecklistItem(note, item.id, event.target.value))}
                    />
                  </label>
                  <button type="button" className="text-btn" onClick={() => onChange(removeChecklistItem(note, item.id))}>Remove</button>
                </li>
              ))}
            </ul>
            <div className="note-check-add">
              <input
                aria-label="New checklist item"
                value={itemDraft}
                placeholder="Add an item"
                onChange={(event) => setItemDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  onChange(addChecklistItem(note, itemDraft));
                  setItemDraft('');
                }}
              />
              <button type="button" className="tool" onClick={() => {
                onChange(addChecklistItem(note, itemDraft));
                setItemDraft('');
              }}>Add</button>
            </div>
          </div>
        </div>
      </div>
      <footer className="status">
        <span>{visible.length} {visible.length === 1 ? 'note' : 'notes'}</span>
        <span>Sorted by pin, then updated</span>
      </footer>
    </section>
  );
}
