import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Dialog, ProgressButton } from '../../chrome/ui';
import { imageFromUrl, readFileAsDataUrl } from './image';
import {
  LAYOUT_LABELS,
  SLIDE_LAYOUTS,
  SLIDE_THEMES,
  THEME_LABELS,
  bulletsOf,
  type DeckModel,
  type Slide,
  type SlideLayout,
} from './model';
import { addSlide, deleteSlide, duplicateSlide, reorderSlides, setDeckTheme, setSlideImage, updateSlide } from './ops';

export function SlideRoom({
  deck,
  reducedMotion,
  onChange,
  onToast,
}: {
  deck: DeckModel;
  reducedMotion: boolean;
  onChange: (next: DeckModel) => void;
  onToast: (message: string, undo?: () => void) => void;
}) {
  const [index, setIndex] = useState(0);
  const [present, setPresent] = useState(false);
  const [presentAt, setPresentAt] = useState(0);
  const [dialog, setDialog] = useState<'image' | null>(null);
  const [imageUrl, setImageUrl] = useState('https://');
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const safeIndex = Math.min(index, Math.max(0, deck.slides.length - 1));
  const slide = deck.slides[safeIndex];

  useEffect(() => {
    if (!present) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPresent(false);
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === ' ') {
        event.preventDefault();
        setPresentAt((value) => Math.min(deck.slides.length - 1, value + 1));
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        setPresentAt((value) => Math.max(0, value - 1));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [present, deck.slides.length]);

  function apply(next: DeckModel, nextIndex = index) {
    onChange(next);
    setIndex(nextIndex);
  }

  function patch(partial: Partial<Slide>) {
    apply(updateSlide(deck, safeIndex, partial));
  }

  async function startPresent() {
    setPresentAt(safeIndex);
    setPresent(true);
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      /* Full-screen present still works as an overlay. */
    }
  }

  function onDrop(to: number, event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (dragFrom == null) return;
    apply(reorderSlides(deck, dragFrom, to), to);
    setDragFrom(null);
  }

  if (!slide) return <p className="loading">This deck has no slides.</p>;

  return (
    <section className={`room slide-room theme-${deck.theme}`} aria-label={deck.title}>
      <div className="toolbar" role="toolbar" aria-label="Slide tools">
        <button type="button" className="tool" onClick={() => {
          const result = addSlide(deck, 'title-bullets', safeIndex);
          apply(result.deck, result.index);
        }}>Add slide</button>
        <button type="button" className="tool" onClick={() => {
          const result = duplicateSlide(deck, safeIndex);
          apply(result.deck, result.index);
        }}>Duplicate</button>
        <button type="button" className="tool" onClick={() => {
          if (deck.slides.length <= 1) {
            onToast('A deck keeps at least one slide.');
            return;
          }
          const result = deleteSlide(deck, safeIndex);
          apply(result.deck, result.index);
        }}>Delete slide</button>
        <span className="tool-gap" />
        <label className="tool-select">
          Layout
          <select
            aria-label="Slide layout"
            value={slide.layout}
            onChange={(event) => patch({ layout: event.target.value as SlideLayout })}
          >
            {SLIDE_LAYOUTS.map((layout) => <option key={layout} value={layout}>{LAYOUT_LABELS[layout]}</option>)}
          </select>
        </label>
        <label className="tool-select">
          Theme
          <select
            aria-label="Deck theme"
            value={deck.theme}
            onChange={(event) => onChange(setDeckTheme(deck, event.target.value as DeckModel['theme']))}
          >
            {SLIDE_THEMES.map((theme) => <option key={theme} value={theme}>{THEME_LABELS[theme]}</option>)}
          </select>
        </label>
        <button type="button" className="tool" onClick={() => setDialog('image')}>Image URL</button>
        <button type="button" className="tool" onClick={() => fileRef.current?.click()}>Upload image</button>
        <input ref={fileRef} hidden type="file" accept="image/*" onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          void readFileAsDataUrl(file).then((src) => onChange(setSlideImage(deck, safeIndex, src)));
        }} />
        <span className="tool-gap" />
        <button type="button" className="tool" onClick={() => void startPresent()}>Present</button>
        <ProgressButton label="PDF" doneLabel="Ready" onRun={async (report) => {
          report(0.7);
          await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 0 : 180));
          report(1);
          window.print();
        }} />
      </div>
      <div className="slide-workspace">
        <ol className="slide-film" aria-label="Slides">
          {deck.slides.map((item, itemIndex) => (
            <li key={item.id}>
              <button
                type="button"
                draggable
                className={`slide-thumb${itemIndex === safeIndex ? ' is-active' : ''}`}
                aria-current={itemIndex === safeIndex}
                onClick={() => setIndex(itemIndex)}
                onDragStart={() => setDragFrom(itemIndex)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => onDrop(itemIndex, event)}
              >
                <span>{itemIndex + 1}</span>
                <strong>{item.title || 'Untitled slide'}</strong>
              </button>
            </li>
          ))}
        </ol>
        <div className="slide-stage">
          <SlideCanvas slide={slide} editable onPatch={patch} />
        </div>
      </div>
      <footer className="status">
        <span>{safeIndex + 1} / {deck.slides.length}</span>
        <span>Saved on this device</span>
      </footer>
      <div className="slide-print" aria-hidden="true">
        {deck.slides.map((item) => (
          <div key={item.id} className={`slide-print-page theme-${deck.theme}`}>
            <SlideCanvas slide={item} />
          </div>
        ))}
      </div>
      {present ? createPortal(
        <div className={`slide-present theme-${deck.theme}`} role="dialog" aria-label="Present" aria-modal="true">
          <SlideCanvas slide={deck.slides[presentAt] ?? slide} />
          <p className="slide-counter">{presentAt + 1} / {deck.slides.length}</p>
          <p className="slide-present-hint">Arrow keys move. Esc leaves.</p>
          <button type="button" className="tool slide-present-exit" onClick={() => {
            setPresent(false);
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
          }}>Exit</button>
        </div>,
        document.body,
      ) : null}
      {dialog === 'image' ? (
        <Dialog title="Insert image" onClose={() => setDialog(null)}>
          <label>Address<input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} autoFocus /></label>
          <div className="dialog-actions">
            <button type="button" className="tool" onClick={() => {
              void imageFromUrl(imageUrl).then((src) => {
                onChange(setSlideImage(deck, safeIndex, src));
                setDialog(null);
              }).catch((error: unknown) => onToast(error instanceof Error ? error.message : 'Could not use that image.'));
            }}>Insert</button>
          </div>
        </Dialog>
      ) : null}
    </section>
  );
}

function SlideCanvas({
  slide,
  editable,
  onPatch,
}: {
  slide: Slide;
  editable?: boolean;
  onPatch?: (patch: Partial<Slide>) => void;
}) {
  return (
    <article className={`slide-canvas layout-${slide.layout}`} aria-label={slide.title || 'Slide'}>
      <Editable
        className="slide-title"
        value={slide.title}
        editable={editable}
        label="Slide title"
        onChange={(title) => onPatch?.({ title })}
      />
      {slide.layout === 'title' ? (
        <Editable
          className="slide-subtitle"
          value={slide.subtitle}
          editable={editable}
          label="Subtitle"
          onChange={(subtitle) => onPatch?.({ subtitle })}
        />
      ) : null}
      {slide.layout === 'title-bullets' ? (
        editable ? (
          <textarea
            className="slide-body"
            aria-label="Bullets"
            value={slide.body}
            onChange={(event) => onPatch?.({ body: event.target.value })}
          />
        ) : (
          <ul className="slide-bullets">
            {bulletsOf(slide.body).filter(Boolean).map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}
          </ul>
        )
      ) : null}
      {slide.layout === 'two-column' ? (
        <div className="slide-columns">
          {editable ? (
            <>
              <textarea className="slide-body" aria-label="Left column" value={slide.body} onChange={(event) => onPatch?.({ body: event.target.value })} />
              <textarea className="slide-body" aria-label="Right column" value={slide.bodyRight} onChange={(event) => onPatch?.({ bodyRight: event.target.value })} />
            </>
          ) : (
            <>
              <p>{slide.body}</p>
              <p>{slide.bodyRight}</p>
            </>
          )}
        </div>
      ) : null}
      {slide.layout === 'image-caption' ? (
        <div className="slide-figure">
          {slide.image ? <img src={slide.image} alt={slide.caption || 'Slide image'} /> : <p className="slide-image-empty">Add an image by URL or upload.</p>}
          <Editable
            className="slide-caption"
            value={slide.caption}
            editable={editable}
            label="Caption"
            onChange={(caption) => onPatch?.({ caption })}
          />
        </div>
      ) : null}
    </article>
  );
}

function Editable({
  value,
  editable,
  label,
  className,
  onChange,
}: {
  value: string;
  editable?: boolean;
  label: string;
  className: string;
  onChange: (value: string) => void;
}) {
  if (!editable) return <div className={className}>{value}</div>;
  return (
    <input
      className={className}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') event.currentTarget.blur();
      }}
    />
  );
}
