"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { cdn } from "@/lib/cdn";

type Msg = { role: "user" | "assistant"; content: string };

const MAX_CHARS = 500;
// Face photo for the launcher and chat header, in the media bucket.
const AVATAR_KEY = "src/images/face.jpg";
const GREETING = "Hi, I am Shahin's AI. Ask me anything about my work.";
const QUICK = ["Your projects?", "Certifications?", "How to reach you?"];
// Once a visitor closes the chat it stays closed for the rest of their visit
// (this tab); a new visit pops it open again.
const CLOSED_KEY = "chat-closed";

export default function ChatWidget() {
  // Starts closed for the server render, then opens right after the page
  // loads unless the visitor already closed it in this tab.
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  // Where focus goes after the next open/close the visitor triggers
  // (the automatic pop-up on landing moves focus nowhere).
  const focusNext = useRef<"input" | "launcher" | null>(null);

  useEffect(() => {
    let closed = false;
    try {
      closed = sessionStorage.getItem(CLOSED_KEY) === "1";
    } catch {
      // storage blocked: just open it
    }
    // Pop up as soon as the visitor lands (no focus grab, so the page still
    // scrolls and screen readers stay where they are).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only storage after hydration
    if (!closed) setOpen(true);
  }, []);

  useEffect(() => {
    if (focusNext.current === "input") inputRef.current?.focus();
    if (focusNext.current === "launcher") launcherRef.current?.focus();
    focusNext.current = null;
  }, [open]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  function openChat() {
    focusNext.current = "input";
    setOpen(true);
  }

  function closeChat() {
    focusNext.current = "launcher";
    setOpen(false);
    try {
      sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {
      // ignore
    }
  }

  async function ask(question: string) {
    const text = question.trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) throw new Error(data.error || "The chat is having trouble right now.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The chat is having trouble right now.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(draft);
  }

  if (!open) {
    return (
      <button ref={launcherRef} type="button" className="chat-launcher" onClick={openChat}>
        <span className="chat-face">
          <Image src={cdn(AVATAR_KEY)} alt="" fill sizes="48px" />
        </span>
        Ask me anything
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Chat with Shahin's AI"
      className="chat-panel"
      onKeyDown={(e) => {
        if (e.key === "Escape") closeChat();
      }}
    >
      <div className="chat-top">
        <span className="chat-face">
          <Image src={cdn(AVATAR_KEY)} alt="Shahin" fill sizes="48px" />
        </span>
        <div className="chat-title">
          <strong>Ask me anything</strong>
          <span className="mute">AI answers on my behalf</span>
        </div>
        <button type="button" className="chat-close" onClick={closeChat} aria-label="Close chat">×</button>
      </div>

      <div ref={logRef} className="chat-log" aria-live="polite">
        <p className="bubble">{GREETING}</p>
        {messages.map((m, i) => (
          <p key={i} className={`bubble${m.role === "user" ? " mine" : ""}`}>
            <span className="sr-only">{m.role === "user" ? "You: " : "Shahin's AI: "}</span>
            {m.content}
          </p>
        ))}
        {busy && <p className="bubble mute">Typing…</p>}
        {error && <p role="alert" className="chat-error">{error}</p>}
      </div>

      <div className="chat-quick">
        {QUICK.map((q) => (
          <button key={q} type="button" onClick={() => void ask(q)} disabled={busy}>{q}</button>
        ))}
      </div>

      <form className="chat-form" onSubmit={submit}>
        <input
          ref={inputRef}
          aria-label="Your question"
          placeholder="Type a question"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_CHARS}
          autoComplete="off"
        />
        <button type="submit" disabled={busy || !draft.trim()}>Send</button>
      </form>
    </div>
  );
}
