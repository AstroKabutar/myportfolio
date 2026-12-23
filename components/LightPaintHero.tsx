"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { cdn } from "@/lib/cdn";

const MAX_POINTS = 40;

export default function LightPaintHero() {
  const [points, setPoints] = useState<string[]>([]);

  function paint(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000);
    const y = Math.round(((e.clientY - r.top) / r.height) * 1000);
    setPoints((pts) => [...pts, `${x},${y}`].slice(-MAX_POINTS));
  }

  const trail = points.join(" ");

  return (
    <section className="hero" onPointerMove={paint} onPointerLeave={() => setPoints([])}>
      <svg className="hero-trail" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs>
          <linearGradient id="trail" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f43f5e" />
            <stop offset="0.5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        {points.length > 1 && (
          <>
            <polyline points={trail} fill="none" stroke="url(#trail)" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.3} vectorEffect="non-scaling-stroke" />
            <polyline points={trail} fill="none" stroke="url(#trail)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <div className="hero-copy">
        <h1>I&apos;m Shahin.</h1>
        <p className="lead">
          Hi there awesome people. I&apos;m a certified cloud engineer,{" "}
          <a href="https://www.credly.com/badges/0cabac0a-7b13-475a-8b7d-e36f32ad6e8d" target="_blank" rel="noopener noreferrer">AWS SAA ↗</a>.
        </p>
        <p className="mute">
          I design highly available, scalable architectures with a zero trust policy in mind, guided by the Well-Architected Framework.
        </p>
        <p className="strong">I am not limited to only cloud.</p>
        <div className="cta-row">
          <Link href="/projects/" className="cta primary">Cloud projects →</Link>
          <Link href="/clicks/" className="cta">See my clicks →</Link>
        </div>
        <p className="hero-hint mute">Move your pointer here to light paint.</p>
      </div>
      <div className="hero-photo">
        <Image
          src={cdn("src/images/me.jpg")}
          alt="Shahin rappelling down a cliff in a yellow jersey and helmet"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 420px"
        />
      </div>
    </section>
  );
}
