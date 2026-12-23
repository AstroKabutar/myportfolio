import type { Metadata } from "next";
import ProjectList from "@/components/ProjectList";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <main className="page">
      <h1>Projects</h1>
      <ProjectList />
    </main>
  );
}
