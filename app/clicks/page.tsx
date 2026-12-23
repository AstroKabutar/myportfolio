import type { Metadata } from "next";
import ClicksGallery from "@/components/ClicksGallery";

export const metadata: Metadata = { title: "My Clicks" };

export default function ClicksPage() {
  return (
    <main className="page">
      <h1>My Clicks</h1>
      <ClicksGallery />
    </main>
  );
}
