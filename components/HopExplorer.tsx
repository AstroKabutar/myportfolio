"use client";

import { useState } from "react";

const hops = [
  { label: "You", text: "Your browser asks for the site over HTTPS." },
  { label: "CloudFront", text: "CloudFront answers from an edge location close to you, so it loads fast anywhere." },
  { label: "S3", text: "S3 holds the built files. There is no server to run or patch." },
  { label: "Terraform", text: "The infrastructure is written in Terraform, so it can be rebuilt from code." },
];
const arrows = ["→", "→", "←"];

export default function HopExplorer() {
  const [hop, setHop] = useState(1);

  return (
    <section className="panel" aria-labelledby="hops-title">
      <h2 id="hops-title">How this page reaches you</h2>
      <p className="mute" style={{ margin: "0 0 20px" }}>Pick a hop.</p>
      <div className="hops mono">
        {hops.map((h, i) => (
          <span key={h.label} style={{ display: "contents" }}>
            <button
              type="button"
              className={`hop${i === 3 ? " dashed" : ""}`}
              aria-pressed={hop === i}
              onClick={() => setHop(i)}
            >
              {h.label}
            </button>
            {i < arrows.length && <span aria-hidden="true">{arrows[i]}</span>}
          </span>
        ))}
      </div>
      <p aria-live="polite" style={{ margin: "18px 0 0" }}>{hops[hop].text}</p>
    </section>
  );
}
