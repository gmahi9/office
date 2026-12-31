import { describe, expect, it } from 'vitest';
import { emptyNote } from './model';
import { renderMarkdown } from './markdown';
import { addChecklistItem, addTag, searchNotes, sortNotes, toggleChecklistItem, togglePin } from './ops';

describe('notes operations', () => {
  it('pins, searches, sorts, tags, and checks items', () => {
    const older = emptyNote('Alpha');
    older.updatedAt = 10;
    older.body = 'pipeline notes';
    const newer = emptyNote('Beta');
    newer.updatedAt = 20;
    newer.body = 'hello';
    let pinned = togglePin(older);
    pinned = addTag(pinned, 'Desk');
    pinned = addChecklistItem(pinned, 'Call lead');
    pinned = toggleChecklistItem(pinned, pinned.items[0]!.id);
    expect(pinned.pinned).toBe(true);
    expect(pinned.tags).toEqual(['Desk']);
    expect(pinned.items[0]?.done).toBe(true);
    const sorted = sortNotes([newer, pinned]);
    expect(sorted[0]?.title).toBe('Alpha');
    expect(searchNotes([newer, pinned], 'pipeline')).toHaveLength(1);
    expect(searchNotes([newer, pinned], '', 'desk')[0]?.title).toBe('Alpha');
  });

  it('renders markdown and escapes HTML', () => {
    const html = renderMarkdown('# Title\n\n**Bold** and <script>alert(1)</script>\n\n- [x] Done\n- item');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<strong>Bold</strong>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('md-tasks');
    expect(html).toContain('<li>item</li>');
  });
});
