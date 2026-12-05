import type { Metadata } from "next";
import ProjectsView from "./ProjectsView";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Every project by Gabriel Arruda — web apps, Rust tools and security work — filterable by technology.",
};

export default function ProjectsPage() {
  return <ProjectsView />;
}
