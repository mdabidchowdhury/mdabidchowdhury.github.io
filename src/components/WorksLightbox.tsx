import { useEffect, useRef, useState } from 'react';
import type { WorksCollection } from '../worksData';
import { Icon } from './Icon';

type WorksLightboxProps = {
  collection: WorksCollection | null;
  initialIndex: number;
  onClose: () => void;
};

export function WorksLightbox({ collection, initialIndex, onClose }: WorksLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initialIndex);

  const items = collection?.items ?? [];
  const total = items.length;
  const safeIndex = total > 0 ? ((index % total) + total) % total : 0;
  const activeItem = items[safeIndex];

  useEffect(() => {
    setIndex(initialIndex);
  }, [collection, initialIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (collection && total > 0) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [collection, total]);

  useEffect(() => {
    if (!collection || total <= 1) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIndex(prev => (prev - 1 + total) % total);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIndex(prev => (prev + 1) % total);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [collection, total]);

  if (!collection || !activeItem) return null;

  const goPrev = () => setIndex(prev => (prev - 1 + total) % total);
  const goNext = () => setIndex(prev => (prev + 1) % total);

  return (
    <dialog
      ref={dialogRef}
      className="works-dialog"
      onCancel={onClose}
      onClick={event => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-labelledby="works-dialog-title"
    >
      <div className="works-dialog-content">
        <div className="works-dialog-header">
          <div className="works-dialog-meta">
            <div className="eyebrow">
              <span /> {collection.category.toUpperCase()} · WORKS GALLERY
            </div>
            <h2 id="works-dialog-title">{collection.title}</h2>
          </div>
          <div className="works-dialog-controls">
            <span className="works-counter" aria-live="polite">
              {safeIndex + 1} / {total}
            </span>
            <button className="dialog-close icon-button works-close-btn" onClick={onClose} aria-label="Close gallery">
              <Icon name="close" size={20} />
            </button>
          </div>
        </div>

        <div className="works-stage">
          {total > 1 && (
            <button className="works-nav works-nav-prev" onClick={goPrev} aria-label="Previous figure">
              <Icon name="chevronLeft" size={20} />
            </button>
          )}
          <img src={activeItem.src} alt={activeItem.alt} loading="lazy" />
          {total > 1 && (
            <button className="works-nav works-nav-next" onClick={goNext} aria-label="Next figure">
              <Icon name="chevronRight" size={20} />
            </button>
          )}
        </div>

        <p className="works-caption">{activeItem.caption}</p>

        {total > 1 && (
          <div className="works-dots" role="tablist" aria-label="Select gallery figure">
            {items.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                className={idx === safeIndex ? 'works-dot active' : 'works-dot'}
                onClick={() => setIndex(idx)}
                aria-label={`Figure ${idx + 1} of ${total}`}
                aria-selected={idx === safeIndex}
              />
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
