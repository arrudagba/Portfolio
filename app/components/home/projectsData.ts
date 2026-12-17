import {
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiPostgresql,
  SiRust,
  SiWebassembly,
  SiPython,
  SiDjango,
  SiMysql,
  SiFramer,
  SiGreensock,
  SiMercadopago,
} from "react-icons/si";
import { TbBrandRust } from "react-icons/tb";
import { IconType } from "react-icons";

export type Project = {
  key: string;
  technologies: { name: string; icon: IconType }[];
  image: string;
  github?: string;
  demo?: string;
  // Shown on the landing page. Everything else lives only on /projects.
  featured?: boolean;
};

// The landing page is a teaser, not a catalogue.
const HOME_PROJECT_LIMIT = 6;

export const projects: Project[] = [
  {
    key: "duxton",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "Motion", icon: SiFramer },
      { name: "GSAP", icon: SiGreensock },
    ],
    image: "/assets/projects/duxton.jpg",
    demo: "https://duxton.com.br",
    featured: true,
  },
  {
    key: "dropai",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "Motion", icon: SiFramer },
      { name: "Mercado Pago", icon: SiMercadopago },
    ],
    image: "/assets/projects/dropai.jpg",
    demo: "https://dropai-smh.com.br",
    featured: true,
  },
    {
    key: "arethusa",
    technologies: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Tailwind", icon: SiTailwindcss },
      { name: "MySQL", icon: SiMysql },
      { name: "Mercado Pago", icon: SiMercadopago },
    ],
    image: "/assets/projects/arethusa.png",
    demo: "https://arethusa.com.br/",
    featured: true,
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
    featured: true,
  },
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
    featured: true,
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
    featured: true,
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
  {
    key: "forecastcrab",
    technologies: [
      { name: "Rust", icon: SiRust },
    ],
    image: "/assets/projects/forecastcrab.png",
    github: "https://github.com/arrudagba/ForecastCrab",
  },
  {
    key: "todo",
    technologies: [
      { name: "Python", icon: SiPython },
    ],
    image: "/assets/projects/todoapp.jpg",
    github: "https://github.com/arrudagba/To-do-App",
  },
  {
    key: "acessobolsas",
    technologies: [
      { name: "Python", icon: SiPython },
      { name: "Django", icon: SiDjango },
      { name: "JavaScript", icon: SiJavascript },
    ],
    image: "/assets/projects/acessobolsas.png",
    github: "https://github.com/arrudagba/AcessoBolsas.com",
  },
  {
    key: "webcrawler",
    technologies: [
      { name: "Rust", icon: SiRust },
    ],
    image: "/assets/projects/webcrawler.png",
    github: "https://github.com/arrudagba/Rust-Web-Crawler",
  },
];

// Landing page grid. The slice is a hard cap: adding a seventh `featured` project
// will not silently make the section longer.
export const featuredProjects: Project[] = projects
  .filter((p) => p.featured)
  .slice(0, HOME_PROJECT_LIMIT);

export const allTechnologies: { name: string; icon: IconType }[] = (() => {
  const seen = new Map<string, IconType>();
  for (const p of projects) {
    for (const tech of p.technologies) {
      if (!seen.has(tech.name)) seen.set(tech.name, tech.icon);
    }
  }
  return Array.from(seen, ([name, icon]) => ({ name, icon }));
})();
