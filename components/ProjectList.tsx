"use client";

import { useState } from "react";
import { cdn } from "@/lib/cdn";
import { comingSoon, projects } from "@/lib/projects";

export default function ProjectList() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="projects">
      {projects.map((p, i) => {
        const isOpen = open === i;
        const bodyId = `project-${i}`;
        return (
          <article key={p.name} className="card">
            <h2>
              <button
                type="button"
                className="card-toggle"
                aria-expanded={isOpen}
                aria-controls={bodyId}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{p.name}</span>
                <span className="sign" aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
            </h2>
            <div id={bodyId} className="card-body" hidden={!isOpen}>
              <div>
                {p.paragraphs.map((t) => <p key={t}>{t}</p>)}
                {p.note && <p className="mute" style={{ fontSize: 15 }}>{p.note}</p>}
                {p.stack && <p className="mono mute stack">{p.stack}</p>}
                <p className="links">
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
                  ))}
                </p>
              </div>
              {p.video && isOpen && (
                <div>
                  <video className="video" controls preload="metadata" playsInline aria-label={p.video.label}>
                    <source src={cdn(p.video.key)} type="video/mp4" />
                    Your browser can&apos;t play this video.
                  </video>
                </div>
              )}
            </div>
          </article>
        );
      })}
      {comingSoon.map((name) => (
        <article key={name} className="card soon">
          <span className="display" style={{ fontSize: 26, fontWeight: 700 }}>{name}</span>
          <span className="mute">Coming soon</span>
        </article>
      ))}
    </div>
  );
}
