import {
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiPostgresql,
  SiRust,
  SiWebassembly,
} from "react-icons/si";
import { TbBrandRust } from "react-icons/tb";
import { IconType } from "react-icons";

export type Project = {
  key: string;
  technologies: { name: string; icon: IconType }[];
  image: string;
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    key: "convertkiller",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "WASM", icon: SiWebassembly },
      { name: "Rust", icon: SiRust },
    ],
    image: "/assets/projects/convertkiller.png",
    demo: "https://convert-killer.vercel.app",
    github: "https://github.com/arrudagba/ConvertKiller",
  },
  {
    key: "portfolio",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
    ],
    image: "/assets/projects/portfolio.png",
    github: "https://github.com/arrudagba/Portfolio",
  },
  {
    key: "casco",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
    ],
    image: "/assets/projects/casco.png",
    demo: "https://casco.inf.puc-rio.br",
  },
  {
    key: "urlshortener",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "JavaScript", icon: SiJavascript },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "ActixWeb", icon: TbBrandRust },
      { name: "PostgreSQL", icon: SiPostgresql },
    ],
    image: "/assets/projects/urlshortener.png",
    demo: "https://url-shortener-steel-ten.vercel.app/",
    github: "https://github.com/arrudagba/URL-Shortener",
  },
];

export const allTechnologies: { name: string; icon: IconType }[] = (() => {
  const seen = new Map<string, IconType>();
  for (const p of projects) {
    for (const tech of p.technologies) {
      if (!seen.has(tech.name)) seen.set(tech.name, tech.icon);
    }
  }
  return Array.from(seen, ([name, icon]) => ({ name, icon }));
})();
