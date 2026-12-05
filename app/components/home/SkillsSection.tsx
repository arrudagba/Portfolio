"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Code, Server, Users, Eye,
  Sparkles, Target,
  Lightbulb, ArrowRight, Award
} from "lucide-react";
import { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "@/app/context/ThemeContext";

import {
  SiHtml5,
  SiCss,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiFramer,
  SiNodedotjs,
  SiExpress,
  SiJsonwebtokens,
  SiZod,
  SiMongodb,
  SiGit,
  SiGithub,
  SiVercel,
  SiPostman,
  SiFigma,
  SiNpm,
  SiEslint,
  SiPrettier,
  SiPostgresql,
  SiRust,
  SiPython,
  SiC,
  SiAngular,
  SiKubernetes,
  SiDocker,
  SiGooglecloud,
  SiMysql,
  SiFirebase,
  SiRedis,
  SiHasura,
  SiActix,
  SiGraphql,
  SiBun,
  SiVuedotjs
} from "react-icons/si";

import { LiaAws } from "react-icons/lia";
import { VscVscode, VscAzure } from "react-icons/vsc";
import { IconType } from "react-icons";


type AnyIcon = LucideIcon | IconType;

interface SkillCategory {
  id: string;
  icon: AnyIcon;
  items: { name: string; icon: AnyIcon }[];
}

interface Skill {
  name: string;
  value: number;
  icon?: AnyIcon;
}


const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    icon: SiReact,
    items: [
      { name: "HTML5", icon: SiHtml5 },
      { name: "CSS3", icon: SiCss },
      { name: "JavaScript", icon: SiJavascript },
      { name: "TypeScript", icon: SiTypescript },
      { name: "React.js", icon: SiReact },
      { name: "Vue.js", icon: SiVuedotjs },
      { name: "Next.js", icon: SiNextdotjs },
      { name: "Angular", icon: SiAngular },
      { name: "Tailwind CSS", icon: SiTailwindcss },
      { name: "Framer Motion", icon: SiFramer },
    ],
  },
  {
    id: "backend",
    icon: SiNodedotjs,
    items: [
      { name: "Node.js", icon: SiNodedotjs },
      { name: "Express.js", icon: SiExpress },
      { name: "JWT", icon: SiJsonwebtokens },
      { name: "Zod", icon: SiZod },
      { name: "Bun", icon: SiBun },
      { name: "Actix Web", icon: SiActix },
      { name: "GraphQL", icon: SiGraphql },
      { name: "REST APIs", icon: Server },
    ],
  },
  {
    id: "database",
    icon: SiPostgresql,
    items: [
      { name: "MongoDB", icon: SiMongodb },
      { name: "MySQL", icon: SiMysql },
      { name: "PostgreSQL", icon: SiPostgresql },
      { name: "Firebase", icon: SiFirebase },
      { name: "Hasura", icon: SiHasura },
      { name: "Redis", icon: SiRedis },
    ],
  },
  {
    id: "devops",
    icon: SiGit,
    items: [
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: SiGithub },
      { name: "Vercel", icon: SiVercel },
      { name: "Postman", icon: SiPostman },
      { name: "Docker", icon: SiDocker },
      { name: "Kubernetes", icon: SiKubernetes },
      { name: "AWS", icon: LiaAws },
      { name: "Azure", icon: VscAzure },
      { name: "Google Cloud", icon: SiGooglecloud },
    ],
  },
  {
    id: "tools",
    icon: VscVscode,
    items: [
      { name: "Figma", icon: SiFigma },
      { name: "VS Code", icon: VscVscode },
      { name: "NPM", icon: SiNpm },
      { name: "ESLint", icon: SiEslint },
      { name: "Prettier", icon: SiPrettier },
    ],
  },
  {
    id: "languages",
    icon: Code,
    items: [
      { name: "Rust", icon: SiRust },
      { name: "Python", icon: SiPython },
      { name: "JavaScript", icon: SiJavascript },
      { name: "TypeScript", icon: SiTypescript },
      { name: "C", icon: SiC },
    ],
  },
];


const technicalSkills: Skill[] = [
  // Linguagens
  { name: "TypeScript", value: 100, icon: SiTypescript },
  { name: "Python", value: 85, icon: SiPython },
  { name: "Rust", value: 95, icon: SiRust },

  // Frontend
  { name: "React", value: 100, icon: SiReact },
  { name: "Vue", value: 75, icon: SiVuedotjs },

  // Backend
  { name: "Node.js", value: 95, icon: SiNodedotjs },
  { name: "Express", value: 90, icon: SiExpress },
  { name: "GraphQL", value: 75, icon: SiGraphql },

  // Banco de dados
  { name: "PostgreSQL", value: 95, icon: SiPostgresql },
  { name: "MongoDB", value: 60, icon: SiMongodb },
];

const humanSkills = [
  { id: 'teamwork', value: 100, icon: Users },
  { id: 'curiosity', value: 100, icon: Eye },
  { id: 'creativity', value: 90, icon: Sparkles },
  { id: 'analytical', value: 80, icon: Target },
  { id: 'problem', value: 100, icon: Lightbulb },
  { id: 'adaptability', value: 90, icon: ArrowRight },
  { id: 'branding', value: 75, icon: Award },
];

function SkillsOverview() {
  const t = useTranslations('Skills');
  return (
    <div className="mb-16 sm:mb-20 lg:mb-28">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-10 sm:mb-14"
      >
        <h2
          className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3"
          style={{ color: "hsl(var(--text))" }}
        >
          {t('overviewTitle')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--primary-dark))] to-[hsl(var(--accent))]">{t('overviewAccent')}</span>
        </h2>
        <p
          className="max-w-2xl mx-auto text-base sm:text-lg text-pretty"
          style={{ color: "hsl(var(--text-secondary))" }}
        >
          {t('overviewDesc')}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {skillCategories.map((category, index) => {
          const Icon = category.icon;

          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="relative backdrop-blur-sm border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 overflow-hidden"
            >
              {/* Background gradient */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, hsl(var(--primary-dark) / 0.18), hsl(var(--primary) / 0.08), hsl(var(--accent) / 0.18))",
                }}
              />

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: "hsl(var(--primary) / 0.2)",
                      border: "1px solid hsl(var(--primary) / 0.4)",
                    }}
                  >
                    <Icon
                      className="w-5 h-5 block"
                      style={{ color: "hsl(var(--primary))" }}
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <h3
                      className="text-lg sm:text-xl font-semibold"
                      style={{ color: "hsl(var(--text))" }}
                    >
                      {t(`categories.${category.id}.title` as any)}{" "}
                    </h3>
                    <p
                      className="text-sm sm:text-base mt-1"
                      style={{ color: "hsl(var(--text-secondary))" }}
                    >
                      {t(`categories.${category.id}.desc` as any)}
                    </p>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {category.items.map(({ name, icon: ItemIcon }) => (
                    <span
                      key={name}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm border"
                      style={{
                        backgroundColor: "hsl(var(--background) / 0.6)",
                        color: "hsl(var(--text-secondary))",
                        borderColor: "hsl(var(--primary) / 0.3)",
                      }}
                    >
                      <ItemIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}


function RadarChart({ skills, title }: { skills: Skill[]; title: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  // The canvas reads --primary when it draws, so it has to redraw on theme change.
  const { theme } = useTheme();

  // Track the container's own size (not the window's): it only fires when the
  // chart's box actually changes, and React skips the update when it hasn't.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setContainerSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || containerSize.width === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use CSS variables for colors so the radar chart matches the theme
    const primaryVar = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const baseRadius = Math.min(centerX, centerY);
    const radius =
      baseRadius < 180 ? baseRadius * 0.48 :
        baseRadius < 260 ? baseRadius * 0.52 :
          baseRadius * 0.55;
    const numSkills = skills.length;

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, rect.height);


    // Draw concentric circles (grid)
    const levels = 5;
    ctx.strokeStyle = 'hsl(' + primaryVar + ' / 0.3)';
    ctx.lineWidth = 1;

    for (let i = 1; i <= levels; i++) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, (radius / levels) * i, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw axis lines from center
    ctx.strokeStyle = 'hsl(' + primaryVar + ' / 0.3)';
    ctx.lineWidth = 1;

    for (let i = 0; i < numSkills; i++) {
      const angle = (Math.PI * 2 * i) / numSkills - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Draw skill polygon
    ctx.beginPath();
    ctx.strokeStyle = 'hsl(' + primaryVar + ' )';
    ctx.fillStyle = 'hsl(' + primaryVar + ' / 0.4)';
    ctx.lineWidth = 2;

    skills.forEach((skill, i) => {
      const angle = (Math.PI * 2 * i) / numSkills - Math.PI / 2;
      const value = skill.value / 100;
      const x = centerX + Math.cos(angle) * radius * value;
      const y = centerY + Math.sin(angle) * radius * value;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

  }, [skills, containerSize, theme]);

  const getIconPosition = (index: number, total: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const centerX = containerSize.width / 2;
    const centerY = containerSize.height / 2;
    const radius = Math.min(centerX, centerY) * 0.55;

    // Responsive label offset based on screen size
    const size = containerSize.width;

    const labelOffset =
      size < 320 ? 26 :
        size < 380 ? 32 :
          size < 450 ? 38 :
            44;

    const labelRadius = radius + labelOffset;

    // Round to 2 decimal places to ensure consistent server/client rendering
    const left = Math.round((centerX + Math.cos(angle) * labelRadius) * 100) / 100;
    const top = Math.round((centerY + Math.sin(angle) * labelRadius) * 100) / 100;

    return {
      left: `${left}px`,
      top: `${top}px`,
    };
  };

  // Determine if screen is mobile for responsive styling
  const isMobile = containerSize.width < 350;
  const isTablet = containerSize.width >= 350 && containerSize.width < 640;

  return (
    <div className="relative w-full">
      <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-6 sm:mb-8 text-center px-2" style={{ color: 'hsl(var(--text))' }}>
        {title}
      </h3>
      <div
        ref={containerRef}
        className="relative w-full aspect-square max-w-[450px] mx-auto"
        style={{ maxHeight: '450px' }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full absolute inset-0"
        />
        {containerSize.width > 0 && skills.map((skill, index) => {
          const Icon = skill.icon;
          const pos = getIconPosition(index, skills.length);
          return (
            <div
              key={index}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 sm:gap-1"
              style={{ left: pos.left, top: pos.top }}
            >
              {Icon && (
                <div
                  className={`${isMobile ? 'w-6 h-6' : isTablet ? 'w-7 h-7' : 'w-8 h-8'} rounded-full flex items-center justify-center mb-0.5 sm:mb-1`}
                  style={{ backgroundColor: `hsl(var(--primary) / 0.2)`, border: `1px solid hsl(var(--primary) / 0.4)` }}
                >
                  <Icon className={`${isMobile ? 'w-3 h-3' : isTablet ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} style={{ color: 'hsl(var(--primary))' }} aria-hidden="true" />
                </div>
              )}
              {/* Labels were 8–10px, below what is comfortably readable; 10–12px
                  still fits the chart's label ring. */}
              <span
                className={`${isMobile ? 'text-[10px] max-w-[52px]' : isTablet ? 'text-[11px] max-w-[60px]' : 'text-xs max-w-[72px]'} text-center leading-tight`}
                style={{ color: 'hsl(var(--text-secondary))' }}
              >
                {skill.name.split('\n').map((line, i) => (
                  <span key={i} className="block">{line}</span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SkillsSection() {
  const t = useTranslations('Skills');
  // Stable array identity, so the radar canvas isn't redrawn on unrelated renders.
  const humanChartSkills = useMemo(
    () => humanSkills.map((s) => ({ name: t(`human.${s.id}` as any), value: s.value, icon: s.icon })),
    [t]
  );
  return (
    <section className="relative py-12 overflow-hidden" id="skills" style={{ backgroundColor: 'hsl(var(--background))' }}>

      {/* Content Container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">

          {/* Skills Overview */}
          <SkillsOverview />

          {/* Skills Charts Title */}
          <div className="mb-8 sm:mb-10 lg:mb-12">
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-normal"
              style={{ color: 'hsl(var(--text))', display: 'inline-block', paddingBottom: '0.25rem', borderBottom: '3px solid hsl(var(--primary))' }}
            >
              {t('chartsTitle')}
            </h2>
          </div>

          {/* Skills Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-16">

            {/* Technical & Dev Skills */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative backdrop-blur-sm border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-10 overflow-hidden"
            >
              <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, hsl(var(--primary-dark) / 0.2), hsl(var(--primary) / 0.1), hsl(var(--accent) / 0.2))' }} />
              <div className="relative z-10">
                <RadarChart skills={technicalSkills} title={t('techTitle')} />
              </div>
            </motion.div>

            {/* Human & Creative Skills */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="relative backdrop-blur-sm border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-10 overflow-hidden"
            >
              <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, hsl(var(--primary-dark) / 0.2), hsl(var(--primary) / 0.1), hsl(var(--accent) / 0.2))' }} />
              <div className="relative z-10">
                <RadarChart skills={humanChartSkills} title={t('humanTitle')} />
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
