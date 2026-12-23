import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <p className="mute">That page doesn&apos;t exist.</p>
      <p><Link href="/" className="cta">Back home →</Link></p>
    </main>
  );
}
