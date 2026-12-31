export type RoomKind = 'sheet' | 'doc' | 'slide' | 'note';

export interface RoomKindInfo {
  kind: RoomKind;
  label: string;
  available: boolean;
  blurb: string;
}

/** The desk knows every room kind. Sheets, Docs, Slides, and Notes are built. */
export const ROOM_KINDS: RoomKindInfo[] = [
  { kind: 'sheet', label: 'Sheets', available: true, blurb: 'Workbooks on this device.' },
  { kind: 'doc', label: 'Docs', available: true, blurb: 'Pages on this device.' },
  { kind: 'slide', label: 'Slides', available: true, blurb: 'Decks on this device.' },
  { kind: 'note', label: 'Notes', available: true, blurb: 'Short notes beside the files.' },
];
