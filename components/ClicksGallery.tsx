"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cdn } from "@/lib/cdn";
import { categories } from "@/lib/photos";

export default function ClicksGallery() {
  const [catIndex, setCatIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const cat = categories[catIndex];
  const photo = photoIndex === null ? null : cat.photos[photoIndex];

  // Keep the native <dialog> (focus trap, Escape to close) in step with state.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (photo && !d.open) d.showModal();
    if (!photo && d.open) d.close();
  }, [photo]);

  function step(delta: number) {
    if (photoIndex === null) return;
    const n = cat.photos.length;
    setPhotoIndex((photoIndex + delta + n) % n);
  }

  function pickCategory(i: number) {
    setCatIndex(i);
    setPhotoIndex(null);
  }

  return (
    <>
      <div className="chips" role="group" aria-label="Photo categories">
        {categories.map((c, i) => (
          <button
            key={c.key}
            type="button"
            className="pill filled thick"
            aria-pressed={i === catIndex}
            onClick={() => pickCategory(i)}
          >
            {c.title} · {c.photos.length}
          </button>
        ))}
      </div>

      {cat.photos.length === 0 ? (
        <p className="empty mute">No photos here yet.</p>
      ) : (
        <div className="grid">
          {cat.photos.map((p, i) => (
            <figure key={p.file}>
              <button
                type="button"
                className="thumb"
                style={{ background: cat.tint }}
                onClick={() => setPhotoIndex(i)}
                aria-label={`Open ${p.title}`}
              >
                <Image src={cdn(`${cat.folder}/${p.file}`)} alt={p.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1160px) 50vw, 380px" />
              </button>
              <figcaption>
                <button type="button" className="caption-btn" onClick={() => setPhotoIndex(i)}>
                  {p.caption} · details →
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="photo-title"
        onClose={() => setPhotoIndex(null)}
        onClick={(e) => {
          // A click on the backdrop lands on the dialog element itself.
          if (e.target === e.currentTarget) setPhotoIndex(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {photo && (
          <>
            <div className="dialog-photo">
              <Image src={cdn(`${cat.folder}/${photo.file}`)} alt={photo.title} fill sizes="560px" />
            </div>
            <h2 id="photo-title">{photo.title}</h2>
            <p className="mute" style={{ margin: "0 0 14px" }}>{photo.text}</p>
            <div className="dialog-actions">
              <button type="button" onClick={() => step(-1)}>← Previous</button>
              <button type="button" onClick={() => step(1)}>Next →</button>
              <button type="button" className="close" onClick={() => setPhotoIndex(null)}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
